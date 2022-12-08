import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class PaginateService {
	selectedPage!: number;

	constructor() {}

	setSelectedPage(page: number): void {
		this.selectedPage = page;
	}

	getSelectedPage(): number {
		return this.selectedPage || 1;
	}
}
