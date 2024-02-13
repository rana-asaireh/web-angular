import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { PictureModalComponent } from './picture-modal.component';

@Injectable({
	providedIn: 'root',
})
export class PictureModalService {
	constructor(private modalService: NgbModal) {}

	openModal(file: string): void {
		const modalReference = this.modalService.open(PictureModalComponent, { centered: true });
		modalReference.componentInstance.imgSrc = apiPaths.files.getFile.replace(
			'{file_key}',
			encodeURIComponent(file),
		);
	}
}
