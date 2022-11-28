import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationDocumentsListComponent } from './application-documents-list.component';

describe('ApplicationDocumentsListComponent', () => {
	let component: ApplicationDocumentsListComponent;
	let fixture: ComponentFixture<ApplicationDocumentsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationDocumentsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationDocumentsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
