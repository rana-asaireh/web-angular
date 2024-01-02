import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';

@Component({
	selector: 'hyr-career-fair-event-item',
	templateUrl: './career-fair-event-item.component.html',
	styleUrls: ['./career-fair-event-item.component.scss'],
})
export class CareerFairEventItemComponent implements OnInit {
	@Input() event!: CareerFairEvent;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() showDeleteButton = true;
	@Input() canViewDetails = false;
	@Input() showQRCode = true;
	@Output() deleteClicked: EventEmitter<CareerFairEvent> = new EventEmitter();
	constructor(private router: Router) {}

	ngOnInit(): void {}

	updateEvent(): void {
		this.router.navigate([`/admin/career-fair-events/update/${this.event._id}`]);
	}

	openDetails(): void {
		this.router.navigate([`/admin/career-fair-events/details/${this.event._id}`]);
	}

	deleteEvent(): void {
		this.deleteClicked.emit(this.event);
	}
}
