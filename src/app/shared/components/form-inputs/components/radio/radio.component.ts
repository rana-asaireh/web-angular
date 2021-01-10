import {Component, Input, OnInit} from '@angular/core';
import {InputBase} from '../../input-base';
import {FormGroup} from '@angular/forms';

@Component({
  selector: 'hyr-radio',
  templateUrl: './radio.component.html',
  styleUrls: ['./radio.component.scss']
})
export class RadioComponent implements OnInit {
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
