import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-inviews-preview-report-modal',
	templateUrl: './inviews-preview-report-modal.component.html',
	styleUrls: ['./inviews-preview-report-modal.component.scss'],
})
export class InviewsPreviewReportModalComponent implements OnInit {
	@Input() link = '';
	safeUrl!: SafeUrl;
	constructor(public activeModal: NgbActiveModal, public domSanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.safeUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(this.link);
	}
}
