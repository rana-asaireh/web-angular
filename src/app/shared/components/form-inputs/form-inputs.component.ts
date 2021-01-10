import {Component, Input, OnInit} from '@angular/core';
import {InputBase} from './input-base';
import {FormGroup} from '@angular/forms';

@Component({
  selector: 'hyr-form-inputs',
  templateUrl: './form-inputs.component.html',
  styleUrls: ['./form-inputs.component.scss']
})
export class FormInputsComponent implements OnInit {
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
