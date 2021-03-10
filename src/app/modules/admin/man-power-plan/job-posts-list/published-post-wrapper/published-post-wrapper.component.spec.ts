import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishedPostWrapperComponent } from './published-post-wrapper.component';

describe('PublishedPostWrapperComponent', () => {
	let component: PublishedPostWrapperComponent;
	let fixture: ComponentFixture<PublishedPostWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublishedPostWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublishedPostWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
