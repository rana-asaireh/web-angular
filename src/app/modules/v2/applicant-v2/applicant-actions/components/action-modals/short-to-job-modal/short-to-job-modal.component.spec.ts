import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShortToJobModalComponent } from './short-to-job-modal.component';

describe('ShortToJobModalComponent', () => {
	let component: ShortToJobModalComponent;
	let fixture: ComponentFixture<ShortToJobModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ShortToJobModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ShortToJobModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
