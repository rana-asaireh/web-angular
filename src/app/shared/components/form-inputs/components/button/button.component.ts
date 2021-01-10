import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

@Component({
  selector: 'hyr-button',
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent implements OnInit {
  @Input() label = 'submit';
  @Input() classes = '';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() size = false;
  @Input() type = false;
  @Output() clicked = new EventEmitter<string>();

  constructor() { }

  onClick = (event: any) => {
    this.clicked.emit(event);
  }

  ngOnInit(): void {
  }

}
