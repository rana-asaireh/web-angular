import {Component, Input, OnInit} from '@angular/core';
import {InputBase} from './input-base';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'hyr-form-input',
  templateUrl: './form-input.component.html',
  styleUrls: ['./form-input.component.scss']
})
export class FormInputComponent implements OnInit {
  @Input() input: InputBase<string>;
  @Input() form: FormGroup = new FormGroup({
    input: new FormControl('')
  });

  constructor() {
    this.input = {
      value: '',
      controlType: '',
      key: '',
      label: '',
      validation: {},
      type: '',
      addonLabel: '',
      options: [],
      config: {}
    };
  }

  isFormValid(): boolean {
    if (this.input.key) {
      return this.form.controls[this.input.key].valid;
    }

    return false;
  }

  ngOnInit(): void {
  }
}
