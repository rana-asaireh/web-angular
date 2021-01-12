import {InputBase} from '../input-base';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import { Injectable } from '@angular/core';

@Injectable({providedIn: 'root'})
export class InputsGeneratorService extends InputBase<string>{

  // generate dynamic input form from schema
  generateFormGroup(inputs: InputBase<string>[]): FormGroup {
    const group: any = {};

    inputs.forEach(input => {
      const validators = [];

      if (input.validation?.required) {
        validators.push(Validators.required);
      }
      if (input.validation?.min) {
        validators.push(Validators.minLength(input.validation?.min));
      }
      if (input.validation?.max) {
        validators.push(Validators.maxLength(input.validation?.max));
      }

      group[input.key] = new FormControl(input.value || '', validators);
    });

    return new FormGroup(group);
  }
}
