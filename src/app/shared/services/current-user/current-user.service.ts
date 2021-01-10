import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class CurrentUserService {
    constructor() {}

    isCurrentUserLoggedIn(): boolean {
        return false;
    }
}
