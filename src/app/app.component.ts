import { Component } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';



@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'hyrdd';
  model: NgbDateStruct;

  constructor() {
    this.model = {
      day: new Date().getDay(),
      month: new Date().getMonth(),
      year: new Date().getFullYear(),
    };
  }
}
