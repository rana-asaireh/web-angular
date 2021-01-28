import { Component, OnInit } from '@angular/core';
import { EvaluationFormService } from '../../service/evaluation-form.service';

@Component({
  selector: 'hyr-standard-evaluation-form',
  templateUrl: './standard-evaluation-form.component.html',
  styleUrls: ['./standard-evaluation-form.component.scss']
})
export class StandardEvaluationFormComponent implements OnInit {

  id = "60102bfdae1436003e87bfd0";
  desc = "";
  categories: any;
  
  constructor(private evaluationFormService: EvaluationFormService) { }

  ngOnInit(): void {
    this.evaluationFormService.getItem(this.id)
      .subscribe((data) => { this.categories = data.categories; console.log(data)},
        (error) => { console.log(error) });
  }

}
