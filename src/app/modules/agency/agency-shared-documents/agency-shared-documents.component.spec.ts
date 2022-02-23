import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencySharedDocumentsComponent } from './agency-shared-documents.component';

describe('AgencySharedDocumentsComponent', () => {
	let component: AgencySharedDocumentsComponent;
	let fixture: ComponentFixture<AgencySharedDocumentsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencySharedDocumentsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencySharedDocumentsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
