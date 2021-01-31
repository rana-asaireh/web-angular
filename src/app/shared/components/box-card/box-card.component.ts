import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'hyr-box-card',
  templateUrl: './box-card.component.html',
  styleUrls: ['./box-card.component.scss']
})
export class BoxCardComponent implements OnInit {
  @Input() label = '';
  @Input() icon = '';
  @Input() link = '';

  constructor() { }

  ngOnInit(): void {
  }

}
