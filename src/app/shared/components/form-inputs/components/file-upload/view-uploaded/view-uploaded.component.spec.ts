import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewUploadedComponent } from './view-uploaded.component';

describe('ViewUploadedComponent', () => {
	let component: ViewUploadedComponent;
	let fixture: ComponentFixture<ViewUploadedComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ViewUploadedComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ViewUploadedComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
