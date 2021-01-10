import {Component, Input, OnInit} from '@angular/core';
import {InputBase} from '../../input-base';
import {FormGroup} from '@angular/forms';

@Component({
  selector: 'hyr-textarea',
  templateUrl: './textarea.component.html',
  styleUrls: ['./textarea.component.scss']
})
export class TextareaComponent implements OnInit {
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
