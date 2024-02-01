import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiCvDownloadOptionsModalComponent } from './ai-cv-download-options-modal.component';

describe('AiCvDownloadOptionsModalComponent', () => {
	let component: AiCvDownloadOptionsModalComponent;
	let fixture: ComponentFixture<AiCvDownloadOptionsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AiCvDownloadOptionsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AiCvDownloadOptionsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
