import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../../service/evaluation-form.service';
import { apiPaths } from '../../../../../shared/api-paths';
@Component({
  selector: 'hyr-standard-evaluation-form',
  templateUrl: './standard-evaluation-form.component.html',
  styleUrls: ['./standard-evaluation-form.component.scss']
})
export class StandardEvaluationFormComponent implements OnInit {

  id = "60102bfdae1436003e87bfd0";
  desc = "hhhhhhh";
  categories: any;
  form = [{ category: 'Appearance Criteria', criteria: [{ name: 'Neatness', desc: "Consider similar job duties, similar working environment, same degree of supervisory and management responsibility" }] },
  { category: 'Problem Solving Skills', criteria: [{ name: 'Neatness', desc: "fjiovfokmvokfmvodm" }, { name: 'Wearing Suits', desc: "fjiovfokmvokfmvodm" }] }];

  constructor(private evaluationFormService: EvaluationFormService) { }

  ngOnInit(): void {
    this.evaluationFormService.get(this.id)
      .subscribe((data) => { this.categories = data.categories; },
        (error) => { console.log(error) });
  }

}
