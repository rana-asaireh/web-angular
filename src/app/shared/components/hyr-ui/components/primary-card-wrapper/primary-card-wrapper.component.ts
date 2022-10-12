import { Component, ContentChild, OnInit, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-primary-card-wrapper',
	templateUrl: './primary-card-wrapper.component.html',
	styleUrls: ['./primary-card-wrapper.component.scss'],
})
export class PrimaryCardWrapperComponent implements OnInit {
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	constructor() {}
	ngOnInit(): void {}
}
