import { Component, ContentChild, Input, OnInit, TemplateRef } from '@angular/core';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';

@Component({
	selector: 'hyr-offcanvas-wrapper',
	templateUrl: './offcanvas-wrapper.component.html',
	styleUrls: ['./offcanvas-wrapper.component.scss'],
})
export class OffcanvasWrapperComponent implements OnInit {
	@Input() offcanvasSchema!: OffcanvasWrapper;
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;

	constructor(public offcanvasService: NgbOffcanvas) {}

	ngOnInit(): void {
		this.offcanvasSchema = {
			title: '',
			isCloseButtonShown: true,
		};
	}
}
