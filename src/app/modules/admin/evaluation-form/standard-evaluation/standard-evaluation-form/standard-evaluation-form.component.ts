import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { EvaluationFormService } from '../../service/evaluation-form.service';

@Component({
  selector: 'hyr-standard-evaluation-form',
  templateUrl: './standard-evaluation-form.component.html',
  styleUrls: ['./standard-evaluation-form.component.scss']
})
export class StandardEvaluationFormComponent implements OnInit, AfterViewInit {

  @ViewChild('logoDiv')
  logoDiv: ElementRef | undefined;
  @ViewChild('formHeadDiv')
  formHeadDiv: ElementRef | undefined;


  id = "60102bfdae1436003e87bfd0";
  desc = "";
  categories: any;
  heightToBeSubtracted = '';

  constructor(private evaluationFormService: EvaluationFormService) { }

  ngOnInit(): void {
    this.evaluationFormService.getItem(this.id)
      .subscribe((data) => { this.categories = data.categories; console.log(data) },
        (error) => { console.log(error) });
  }

  ngAfterViewInit(): void {
    this.heightToBeSubtracted = (this.logoDiv?.nativeElement.offsetHeight + this.formHeadDiv?.nativeElement.offsetHeight) + 'px';
  }

}
