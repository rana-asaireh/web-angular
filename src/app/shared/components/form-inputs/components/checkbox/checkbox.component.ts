import {Component, Input, OnInit} from '@angular/core';
import {InputBase} from '../../input-base';
import {FormGroup} from '@angular/forms';

@Component({
  selector: 'hyr-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrls: ['./checkbox.component.scss']
})
export class CheckboxComponent implements OnInit {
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

  ngOnInit(): void {
  }

}
