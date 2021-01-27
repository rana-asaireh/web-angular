import { Component, Input, OnInit } from '@angular/core';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'hyr-input-color',
  templateUrl: './input-color.component.html',
  styleUrls: ['./input-color.component.scss']
})
export class InputColorComponent implements OnInit {
  @Input() colorInput = new InputBase<string>();
  @Input() form: FormGroup = new FormGroup({});

  constructor() {
    this.colorInput = {
      value: '',
      controlType: '',
      key: '',
      label: '',
      placeholder: '',
      validation: {},
      type: '',
      options: [],
      config: {},
      placeholder: ''
    };
  }

  ngOnInit(): void {
  }

}
