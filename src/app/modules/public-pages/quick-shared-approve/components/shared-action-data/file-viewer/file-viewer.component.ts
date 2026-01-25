import { Component, Input } from '@angular/core';
import { OfferDocument } from '@shared/models/public-action-modal';

@Component({
	selector: 'hyr-file-viewer',
	templateUrl: './file-viewer.component.html',
	styleUrls: ['./file-viewer.component.scss'],
})
export class FileViewerComponent {
	@Input() document!: OfferDocument;
}
