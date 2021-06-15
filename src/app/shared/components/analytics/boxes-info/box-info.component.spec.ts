import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BoxesInfoComponent } from './boxes-info.component';

describe('BoxesInfoComponent', () => {
	let component: BoxesInfoComponent;
	let fixture: ComponentFixture<BoxesInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BoxesInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BoxesInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
