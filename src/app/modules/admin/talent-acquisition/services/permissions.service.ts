import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class PermissionsService {
	constructor() {}

	isAllowedAction(): boolean {
		return true;
	}
}
