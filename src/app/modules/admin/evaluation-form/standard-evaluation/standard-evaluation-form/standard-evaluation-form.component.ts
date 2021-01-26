import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hyr-standard-evaluation-form',
  templateUrl: './standard-evaluation-form.component.html',
  styleUrls: ['./standard-evaluation-form.component.scss']
})
export class StandardEvaluationFormComponent implements OnInit {

  form = [{ category: 'Appearance Criteria', criteria: [{ name: 'Neatness', desc: "Consider similar job duties, similar working environment, same degree of supervisory and management responsibility" }] },
  { category: 'Problem Solving Skills', criteria: [{ name: 'Neatness', desc: "fjiovfokmvokfmvodm" }, { name: 'Wearing Suits', desc: "fjiovfokmvokfmvodm" }] }];
  constructor() { }

  ngOnInit(): void {
  }

}
