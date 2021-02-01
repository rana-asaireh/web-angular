import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'hyr-standard-evaluation-form-criteria',
  templateUrl: './standard-evaluation-form-criteria.component.html',
  styleUrls: ['./standard-evaluation-form-criteria.component.scss']
})
export class StandardEvaluationFormCriteriaComponent implements OnInit {

  @Input() name = "";
  @Input() desc = "";
  
  constructor() { }

  ngOnInit(): void {
  }

}
