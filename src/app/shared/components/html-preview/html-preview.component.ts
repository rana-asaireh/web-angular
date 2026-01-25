import { Component, Input, ViewEncapsulation } from '@angular/core';

@Component({
	selector: 'hyr-html-preview',
	templateUrl: './html-preview.component.html',
	styleUrls: ['./html-preview.component.scss'],
	encapsulation: ViewEncapsulation.ShadowDom,
})
export class HtmlPreviewComponent {
	@Input() HTML = '';
	@Input() classes = '';
}
