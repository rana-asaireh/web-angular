import { Component, OnInit, TemplateRef } from '@angular/core';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-offcanvas-wrapper',
	templateUrl: './offcanvas-wrapper.component.html',
	styleUrls: ['./offcanvas-wrapper.component.scss'],
})
export class OffcanvasWrapperComponent implements OnInit {
	constructor(private offcanvasService: NgbOffcanvas) {}

	ngOnInit(): void {}
	openEnd(content: TemplateRef<any>) {
		this.offcanvasService.open(content, { position: 'end' });
	}
}
