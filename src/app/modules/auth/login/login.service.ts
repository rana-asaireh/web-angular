import { Injectable } from '@angular/core';
import { InputBase } from '../../../shared/components/form-inputs/input-base';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  constructor() { }

  getFormInputs = () => {
    const schema: InputBase<string>[] = [];

    return of(schema);
  }
}
