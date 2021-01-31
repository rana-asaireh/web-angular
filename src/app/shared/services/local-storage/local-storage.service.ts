import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class LocalStorageService {
	constructor() {}
	prefix = '';

	getLocalStorageItem(key: string): string {
		return localStorage.getItem(this.prefix + key) || '';
	}

	setLocalStorageItem(key: string, data: string): void {
		localStorage.setItem(this.prefix + key, data);
	}

	removeLocalStorageItem(key: string): void {
		localStorage.removeItem(this.prefix + key);
	}

	getSessionStorageItem(key: string): string {
		return sessionStorage.getItem(this.prefix + key) || '';
	}

	setSessionStorageItem(key: string, data: string): void {
		sessionStorage.setItem(this.prefix + key, data);
	}

	removeSessionStorageItem(key: string): void {
		sessionStorage.removeItem(this.prefix + key);
	}
}
