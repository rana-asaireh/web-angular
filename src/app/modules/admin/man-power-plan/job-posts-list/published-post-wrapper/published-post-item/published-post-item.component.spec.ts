import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishedPostItemComponent } from './published-post-item.component';

describe('PublishedPostItemComponent', () => {
	let component: PublishedPostItemComponent;
	let fixture: ComponentFixture<PublishedPostItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublishedPostItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublishedPostItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
