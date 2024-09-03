import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationDocumentsModalComponent } from './application-documents-modal.component';

describe('ApplicationDocumentsModalComponent', () => {
	let component: ApplicationDocumentsModalComponent;
	let fixture: ComponentFixture<ApplicationDocumentsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationDocumentsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationDocumentsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
