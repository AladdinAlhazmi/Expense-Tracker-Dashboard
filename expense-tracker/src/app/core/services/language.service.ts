import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Observable } from 'rxjs';

const LANGUAGE_KEY = 'expenses_language_v1';

export type Language = 'en' | 'ar';

export interface LanguageConfig {
  code: Language;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' }
];

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private currentLanguageSubject = new BehaviorSubject<Language>('en');
  public currentLanguage$ = this.currentLanguageSubject.asObservable();

  constructor(private translate: TranslateService) {
    this.initializeLanguage();
  }

  private initializeLanguage(): void {
    // Set available languages
    this.translate.addLangs(['en', 'ar']);
    this.translate.setDefaultLang('en');

    // Load saved language or detect from browser
    const savedLanguage = this.getSavedLanguage();
    if (savedLanguage) {
      this.setLanguage(savedLanguage);
    } else {
      // Detect browser language
      const browserLang = this.translate.getBrowserLang();
      const lang: Language = browserLang === 'ar' ? 'ar' : 'en';
      this.setLanguage(lang);
    }
  }

  private getSavedLanguage(): Language | null {
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY);
      if (saved && (saved === 'en' || saved === 'ar')) {
        return saved as Language;
      }
    } catch (error) {
      console.error('Error loading language from storage:', error);
    }
    return null;
  }

  private saveLanguage(lang: Language): void {
    try {
      localStorage.setItem(LANGUAGE_KEY, lang);
    } catch (error) {
      console.error('Error saving language to storage:', error);
    }
  }

  setLanguage(lang: Language): void {
    this.translate.use(lang);
    this.currentLanguageSubject.next(lang);
    this.saveLanguage(lang);
    this.applyDirection(lang);
  }

  private applyDirection(lang: Language): void {
    const config = LANGUAGES.find(l => l.code === lang);
    const dir = config?.dir || 'ltr';
    
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', dir);
    
    // Toggle RTL class for Tailwind
    if (dir === 'rtl') {
      document.documentElement.classList.add('rtl');
    } else {
      document.documentElement.classList.remove('rtl');
    }
  }

  getCurrentLanguage(): Language {
    return this.currentLanguageSubject.value;
  }

  getLanguageConfig(lang?: Language): LanguageConfig | undefined {
    const code = lang || this.getCurrentLanguage();
    return LANGUAGES.find(l => l.code === code);
  }

  isRTL(): boolean {
    return this.getLanguageConfig()?.dir === 'rtl';
  }

  toggleLanguage(): void {
    const current = this.getCurrentLanguage();
    const newLang: Language = current === 'en' ? 'ar' : 'en';
    this.setLanguage(newLang);
  }

  getAvailableLanguages(): LanguageConfig[] {
    return LANGUAGES;
  }
}

