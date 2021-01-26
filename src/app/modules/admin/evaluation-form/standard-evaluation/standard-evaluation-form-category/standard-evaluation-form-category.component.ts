import { Component, OnInit, Input } from '@angular/core';
import { AnyTxtRecord } from 'dns';

@Component({
  selector: 'hyr-standard-evaluation-form-category',
  templateUrl: './standard-evaluation-form-category.component.html',
  styleUrls: ['./standard-evaluation-form-category.component.scss']
})
export class StandardEvaluationFormCategoryComponent implements OnInit {

  @Input() public category: any;

  constructor() { }

  ngOnInit(): void {
  }

}
