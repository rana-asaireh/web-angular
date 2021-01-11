import {Component, Input, OnInit} from '@angular/core';
import {FormGroup} from '@angular/forms';
import {InputBase} from '../../input-base';

@Component({
  selector: 'hyr-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.scss']
})
export class DropdownComponent implements OnInit {
  menuModel: null;
  @Input() input: InputBase<string>;
  @Input() form: FormGroup = new FormGroup({});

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

  ngOnInit(): void {
  }
}
