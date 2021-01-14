import { Component, Input, OnInit, Output } from '@angular/core';
import { EventEmitter } from '@angular/core';

@Component({
  selector: 'hyr-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss']
})
export class PaginationComponent implements OnInit {
  @Input() page: number = 1;
  @Input() pageSize: number = 1;
  @Input() collectionSize: number = 1;
  @Output() valueChange = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
  }
  pageChange (event: any ) {
    this.page = event;
    this.valueChange.emit(this.page + '');
  }
}
