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
  dateModel: NgbDateStruct;
  @Input() input: InputBase<string>;
  @Input() form: FormGroup = new FormGroup({});

  constructor() {
    this.dateModel = {year: 2010, month: 1, day: 1};
    this.input = {
      value: '',
      controlType: '',
      key: '',
      label: '',
      validation: {required: false, minDate: {year: 2010, month: 1, day: 1}, maxDate: {year: 2048, month: 12, day: 31}},
      type: '',
      addonLabel: '',
      options: [],
      config: {}
    };

  }

  ngOnInit(): void {
  }
}
