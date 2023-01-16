import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateJoiningDateComponent } from './update-joining-date.component';

describe('UpdateJoiningDateComponent', () => {
	let component: UpdateJoiningDateComponent;
	let fixture: ComponentFixture<UpdateJoiningDateComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UpdateJoiningDateComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UpdateJoiningDateComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
