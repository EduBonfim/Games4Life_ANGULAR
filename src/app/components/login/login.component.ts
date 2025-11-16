import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { cpfValidator } from '../../validators/cpf.validator';
import { cepValidator } from '../../validators/cep.validator';
import { passwordValidator } from '../../validators/password.validator';
import { HttpClient } from '@angular/common/http';
import { AuthService, RegisterResult } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, OnDestroy {
  isLogin = true; // True = login, False = cadastro
  loginForm: FormGroup;
  registerForm: FormGroup;
  // Step 2 - endereço
  isAddressStep = false;
  addressForm!: FormGroup;
  savedAddressesCount = 0;
  addresses: any[] = [];
  editingIndex: number | null = null;
  cepLookupLoading = false;
  cepLookupError: string | null = null;
  loginFailed = false;
  registerFailed = false;
  registerMessage = '';
  // toggles de visibilidade de senha
  showLoginPassword = false;
  showRegPassword = false;
  showRegConfirmPassword = false;
  private intendedUrl: string | null = null;
  redirectCountdown: number | null = null;
  private redirectInterval: any = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      cpf: ['', [Validators.required, cpfValidator()]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6), passwordValidator()]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
    // endereço é inicializado quando entra no step
  }

  ngOnInit(): void {
    const redirectParam = this.route.snapshot.queryParamMap.get('redirect');
    if (redirectParam) {
      // Mapear valores conhecidos; hoje usamos 'rent' -> '/rent'
      this.intendedUrl = redirectParam === 'rent' ? '/rent' : (`/${redirectParam.replace(/^\//, '')}`);
    }
    if (this.authService.isLoggedIn()) {
      if (this.authService.isAdmin()) {
        this.router.navigate(['/admin']);
      } else if (this.intendedUrl) {
        this.router.navigate([this.intendedUrl]);
      } else {
        this.router.navigate(['/rent']);
      }
    }
  }

  ngOnDestroy(): void {
    if (this.redirectInterval) {
      clearInterval(this.redirectInterval);
      this.redirectInterval = null;
    }
  }

  private beginRedirectCountdown(url: string): void {
    this.redirectCountdown = 3;
    if (this.redirectInterval) {
      clearInterval(this.redirectInterval);
    }
    this.redirectInterval = setInterval(() => {
      if (this.redirectCountdown !== null) {
        this.redirectCountdown = this.redirectCountdown - 1;
        if (this.redirectCountdown <= 0) {
          clearInterval(this.redirectInterval);
          this.redirectInterval = null;
          this.router.navigate([url]);
        }
      }
    }, 1000);
  }

  toggleForm(): void {
    this.isLogin = !this.isLogin;
    this.isAddressStep = false;
    this.loginFailed = false;
    this.registerFailed = false;
    this.registerMessage = '';
    this.editingIndex = null;
    this.cepLookupError = null;
  }

  // Getters para facilitar o template
  get fLogin() { return this.loginForm.controls; }
  get f() { return this.registerForm.controls; }
  get passwordsMismatch(): boolean {
    const p = this.registerForm.get('password')?.value;
    const c = this.registerForm.get('confirmPassword')?.value;
    return !!p && !!c && p !== c;
  }

  // Getters para checklist de senha
  get passwordValue(): string {
    return this.registerForm.get('password')?.value || '';
  }

  get hasMinLength(): boolean {
    return this.passwordValue.length >= 6;
  }

  get hasUpperCase(): boolean {
    return /[A-Z]/.test(this.passwordValue);
  }

  get hasNumber(): boolean {
    return /[0-9]/.test(this.passwordValue);
  }

  get hasSpecialChar(): boolean {
    return /[!@#$%&*_\-+=]/.test(this.passwordValue);
  }

  // Máscaras simples para CPF e Telefone
  onCpfInput(ev: Event): void {
    const input = ev.target as HTMLInputElement | null;
    if (!input) return;
    const digits = (input.value || '').replace(/\D/g, '').slice(0, 11);
    let out = digits;
    if (digits.length > 3) out = digits.slice(0,3) + '.' + digits.slice(3);
    if (digits.length > 6) out = out.slice(0,7) + '.' + out.slice(7);
    if (digits.length > 9) out = out.slice(0,11) + '-' + out.slice(11);
    this.registerForm.get('cpf')?.setValue(out, { emitEvent: false });
  }

  onPhoneInput(ev: Event): void {
    const input = ev.target as HTMLInputElement | null;
    if (!input) return;
    const digits = (input.value || '').replace(/\D/g, '').slice(0, 12);
    // Formato (00)-00000-0000
    let out = digits;
    if (digits.length > 0) out = '(' + digits.slice(0,2);
    if (digits.length >= 2) out = out + ')';
    if (digits.length > 2) out = out + '-' + digits.slice(2,7);
    if (digits.length > 7) out = out + '-' + digits.slice(7);
    this.registerForm.get('phone')?.setValue(out, { emitEvent: false });
  }

  onPasswordInput(ev: Event, fieldName: 'password' | 'confirmPassword'): void {
    const input = ev.target as HTMLInputElement | null;
    if (!input) return;
    // Permitir apenas letras (a-z, A-Z), números (0-9) e caracteres especiais comuns (!@#$%&*_-+=)
    const sanitized = (input.value || '').replace(/[^a-zA-Z0-9!@#$%&*_\-+=]/g, '');
    this.registerForm.get(fieldName)?.setValue(sanitized, { emitEvent: false });
  }

  onSubmitLogin(): void {
    this.loginFailed = false;

    if (this.loginForm.invalid) {
      return;
    }

    const { username, password } = this.loginForm.value;

    if (this.authService.login(username, password)) {
      if (this.authService.isAdmin()) {
        this.beginRedirectCountdown('/admin');
      } else if (this.intendedUrl) {
        this.beginRedirectCountdown(this.intendedUrl);
      } else {
        this.beginRedirectCountdown('/rent');
      }
    } else {
      this.loginFailed = true;
    }
  }

  onSubmitRegister(): void {
    this.registerFailed = false;
    this.registerMessage = '';

    if (this.registerForm.invalid) {
      return;
    }

    const { name, cpf, email, phone, username, password, confirmPassword } = this.registerForm.value;

    if (password !== confirmPassword) {
      this.registerFailed = true;
      this.registerMessage = 'As senhas não conferem. Digite novamente.';
      return;
    }

    const result: RegisterResult = this.authService.registerCliente(name, cpf, email, phone, username, password);
    if (result.success) {
      // Avançar para o step de endereço (sem redirecionar agora)
      this.isAddressStep = true;
      this.isLogin = false;
      this.registerMessage = '';
      this.loginFailed = false;
      this.registerFailed = false;
      this.initAddressForm();
    } else {
      this.registerFailed = true;
      switch (result.reason) {
        case 'invalid-cpf':
          this.registerMessage = 'CPF inválido. Verifique os dígitos e tente novamente.';
          break;
        case 'duplicate-cpf':
          this.registerMessage = 'Este CPF já está cadastrado. Faça login ou use outro CPF.';
          break;
        case 'duplicate-username':
          this.registerMessage = 'Este nome de usuário já está em uso. Escolha outro.';
          break;
        default:
          this.registerMessage = 'Não foi possível concluir o cadastro.';
      }
    }
  }

  private initAddressForm(): void {
    // carregar endereços existentes do usuário atual (se houver)
    try {
      const raw = localStorage.getItem('currentUser');
      this.addresses = raw ? (JSON.parse(raw).addresses || []) : [];
    } catch { this.addresses = []; }
    this.savedAddressesCount = Array.isArray(this.addresses) ? this.addresses.length : 0;

    this.addressForm = this.fb.group({
      address: ['', [Validators.required]],
      number: ['', [Validators.required]],
      district: ['', [Validators.required]],
      cep: ['', [Validators.required, cepValidator()]],
      city: ['', [Validators.required]],
      uf: ['', [Validators.required, Validators.maxLength(2), Validators.minLength(2)]],
      reference: ['', [Validators.maxLength(100)]],
      type: ['Casa', [Validators.required]], // Casa | Trabalho
      isDefault: [false]
    });
  }

  onCepInput(ev: Event): void {
    const input = ev.target as HTMLInputElement | null;
    if (!input) return;
    const digits = (input.value || '').replace(/\D/g, '').slice(0, 8);
    let out = digits;
    if (digits.length > 5) out = digits.slice(0,5) + '-' + digits.slice(5);
    this.addressForm.get('cep')?.setValue(out, { emitEvent: false });

    // consulta ViaCEP quando completo (8 dígitos)
    if (digits.length === 8) {
      this.lookupCep(digits);
    } else {
      this.cepLookupError = null;
    }
  }

  private lookupCep(digitsOnlyCep: string): void {
    this.cepLookupLoading = true;
    this.cepLookupError = null;
    this.http.get<any>(`https://viacep.com.br/ws/${digitsOnlyCep}/json/`).subscribe({
      next: (data) => {
        this.cepLookupLoading = false;
        if (data && !data.erro) {
          if (data.logradouro) this.addressForm.get('address')?.setValue(data.logradouro);
          if (data.bairro) this.addressForm.get('district')?.setValue(data.bairro);
          if (data.localidade) this.addressForm.get('city')?.setValue(data.localidade);
          if (data.uf) this.addressForm.get('uf')?.setValue(data.uf);
        } else {
          this.cepLookupError = 'CEP não encontrado';
        }
      },
      error: () => {
        this.cepLookupLoading = false;
        this.cepLookupError = 'Falha ao consultar CEP';
      }
    });
  }

  onSubmitAddress(addAnother: boolean = false): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    const addr = this.addressForm.value;
    const raw = localStorage.getItem('currentUser');
    if (!raw) return;
    let current = JSON.parse(raw);
    // atualizar estrutura em clients
    const allRaw = localStorage.getItem('clients') || '[]';
    const clients = JSON.parse(allRaw);
    const idx = clients.findIndex((c: any) => c.cpf === current.cpf);
    const nextAddresses = Array.isArray(current.addresses) ? [...current.addresses] : [];
    if (this.editingIndex !== null) {
      nextAddresses[this.editingIndex] = {
        address: addr.address,
        number: addr.number,
        district: addr.district,
        cep: addr.cep,
        city: addr.city,
        uf: addr.uf,
        reference: addr.reference || '',
        type: addr.type,
        default: !!addr.isDefault
      };
    } else {
      if (nextAddresses.length >= 2) {
        return; // já possui 2
      }
      nextAddresses.push({
        address: addr.address,
        number: addr.number,
        district: addr.district,
        cep: addr.cep,
        city: addr.city,
        uf: addr.uf,
        reference: addr.reference || '',
        type: addr.type,
        default: nextAddresses.length === 0 ? true : !!addr.isDefault
      });
    }
    // garantir apenas um padrão
    if (addr.isDefault) {
      for (let i = 0; i < nextAddresses.length; i++) {
        nextAddresses[i].default = i === (this.editingIndex ?? (nextAddresses.length - 1));
      }
    }
    current = { ...current, addresses: nextAddresses };
    if (idx !== -1) {
      clients[idx] = { ...clients[idx], addresses: nextAddresses };
      localStorage.setItem('clients', JSON.stringify(clients));
    }
    localStorage.setItem('currentUser', JSON.stringify(current));
    this.addresses = nextAddresses;
    this.savedAddressesCount = nextAddresses.length;

    if (addAnother && this.savedAddressesCount < 2 && this.editingIndex === null) {
      this.addressForm.reset({ address: '', number: '', district: '', cep: '', reference: '', type: 'Casa' });
      return;
    }
    this.editingIndex = null;
    // Não redirecionar automaticamente - aguardar botão Concluir
  }

  finishRegistration(): void {
    const target = this.intendedUrl ? this.intendedUrl : '/rent';
    this.beginRedirectCountdown(target);
  }

  editAddress(i: number): void {
    this.editingIndex = i;
    const a = this.addresses[i];
    this.addressForm.setValue({
      address: a.address || '',
      number: a.number || '',
      district: a.district || '',
      cep: a.cep || '',
      city: a.city || '',
      uf: a.uf || '',
      reference: a.reference || '',
      type: a.type || 'Casa',
      isDefault: !!a.default
    });
  }

  removeAddress(i: number): void {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return;
    let current = JSON.parse(raw);
    const allRaw = localStorage.getItem('clients') || '[]';
    const clients = JSON.parse(allRaw);
    const idx = clients.findIndex((c: any) => c.cpf === current.cpf);
    const next = (Array.isArray(current.addresses) ? [...current.addresses] : []).filter((_: any, k: number) => k !== i);
    current = { ...current, addresses: next };
    if (idx !== -1) {
      clients[idx] = { ...clients[idx], addresses: next };
      localStorage.setItem('clients', JSON.stringify(clients));
    }
    localStorage.setItem('currentUser', JSON.stringify(current));
    this.addresses = next;
    this.savedAddressesCount = next.length;
    if (this.editingIndex === i) {
      this.editingIndex = null;
      this.addressForm.reset({ address: '', number: '', district: '', cep: '', reference: '', type: 'Casa' });
    }
  }
}
