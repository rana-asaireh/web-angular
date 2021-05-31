import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddAgencyModalComponent } from './add-agency-modal.component';

describe('AddAgencyModalComponent', () => {
	let component: AddAgencyModalComponent;
	let fixture: ComponentFixture<AddAgencyModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AddAgencyModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AddAgencyModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
