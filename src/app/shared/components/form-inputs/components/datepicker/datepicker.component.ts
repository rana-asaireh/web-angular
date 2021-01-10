import {Component, Input, OnInit} from '@angular/core';
import {NgbDateStruct} from '@ng-bootstrap/ng-bootstrap';
import {InputBase} from '../../input-base';
import {FormGroup} from '@angular/forms';

@Component({
  selector: 'hyr-datepicker',
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.scss']
})
export class DatepickerComponent implements OnInit {
  dateModel: NgbDateStruct | undefined;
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
