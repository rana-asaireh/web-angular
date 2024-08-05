import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationDocumentsListDetailsComponent } from './application-documents-list-details.component';

describe('ApplicationDocumentsListDetailsComponent', () => {
	let component: ApplicationDocumentsListDetailsComponent;
	let fixture: ComponentFixture<ApplicationDocumentsListDetailsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationDocumentsListDetailsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationDocumentsListDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
