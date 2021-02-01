import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'hyr-standard-evaluation',
  templateUrl: './standard-evaluation.component.html',
  styleUrls: ['./standard-evaluation.component.scss']
})
export class StandardEvaluationComponent implements OnInit {

  constructor(private location: Location) { }

  ngOnInit(): void {
  }

  goBack(): void {
    this.location.back()
  }

}
