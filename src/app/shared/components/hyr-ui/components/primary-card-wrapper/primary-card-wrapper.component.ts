import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-primary-card-wrapper',
	templateUrl: './primary-card-wrapper.component.html',
	styleUrls: ['./primary-card-wrapper.component.scss'],
})
export class PrimaryCardWrapperComponent {
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	@ContentChild('headerTemplate') headerTemplateRef!: TemplateRef<any>;
	@Input() withPadding = true;
	@Input() showHeader = true;
	@Input() withHeaderBorder = true;
	@Input() background = 'bg-white';
	@Input() headerBackground: 'bg-primary-5' | 'bg-body' | '' = '';
	@Input() withH100 = false;
	@Input() withW100 = false;
	@Input() withPrimaryBorder = false;
	@Input() fullHeightWithMinVh100 = false;
	@Input() withShadow = true;
	@Input() withOuterBorder = false;
	@Input() isRounded = true;
	@Input() scrollable = false;
	@Input() hasNextPage = false;
	@Output() scrolledToEnd = new EventEmitter();
}
