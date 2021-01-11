import {Component, Input, OnInit} from '@angular/core';
import {InputBase} from './input-base';
import {FormGroup} from '@angular/forms';

@Component({
  selector: 'hyr-form-input',
  templateUrl: './form-input.component.html',
  styleUrls: ['./form-input.component.scss']
})
export class FormInputComponent implements OnInit {
  @Input() input: InputBase<string>;
  @Input() form: FormGroup = new FormGroup({});

  constructor() {
    this.input = {
      value: undefined,
      controlType: '',
      key: '',
      label: '',
      validation: {required: false, min: 0, max: 250},
      type: '',
      addonLabel: '',
      options: [],
      config: {}
    };
  }

  isFormValid = () => {
    return this.form?.controls[this.input.key].valid;
  }

  ngOnInit(): void {
  }
}
