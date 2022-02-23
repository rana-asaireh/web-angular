import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyDocumentModalComponent } from './agency-document-modal.component';

describe('AgencyDocumentModalComponent', () => {
	let component: AgencyDocumentModalComponent;
	let fixture: ComponentFixture<AgencyDocumentModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyDocumentModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyDocumentModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
