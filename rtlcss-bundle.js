(function () {
	function r(e, n, t) {
		function o(i, f) {
			if (!n[i]) {
				if (!e[i]) {
					var c = 'function' == typeof require && require;
					if (!f && c) return c(i, !0);
					if (u) return u(i, !0);
					var a = new Error("Cannot find module '" + i + "'");
					throw ((a.code = 'MODULE_NOT_FOUND'), a);
				}
				var p = (n[i] = { exports: {} });
				e[i][0].call(
					p.exports,
					function (r) {
						var n = e[i][1][r];
						return o(n || r);
					},
					p,
					p.exports,
					r,
					e,
					n,
					t,
				);
			}
			return n[i].exports;
		}
		for (var u = 'function' == typeof require && require, i = 0; i < t.length; i++) o(t[i]);
		return o;
	}
	return r;
})()(
	{
		1: [
			function (require, module, exports) {
				'use strict';

				exports.byteLength = byteLength;
				exports.toByteArray = toByteArray;
				exports.fromByteArray = fromByteArray;

				var lookup = [];
				var revLookup = [];
				var Arr = typeof Uint8Array !== 'undefined' ? Uint8Array : Array;

				var code = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
				for (var i = 0, len = code.length; i < len; ++i) {
					lookup[i] = code[i];
					revLookup[code.charCodeAt(i)] = i;
				}

				// Support decoding URL-safe base64 strings, as Node.js does.
				// See: https://en.wikipedia.org/wiki/Base64#URL_applications
				revLookup['-'.charCodeAt(0)] = 62;
				revLookup['_'.charCodeAt(0)] = 63;

				function getLens(b64) {
					var len = b64.length;

					if (len % 4 > 0) {
						throw new Error('Invalid string. Length must be a multiple of 4');
					}

					// Trim off extra bytes after placeholder bytes are found
					// See: https://github.com/beatgammit/base64-js/issues/42
					var validLen = b64.indexOf('=');
					if (validLen === -1) validLen = len;

					var placeHoldersLen = validLen === len ? 0 : 4 - (validLen % 4);

					return [validLen, placeHoldersLen];
				}

				// base64 is 4/3 + up to two characters of the original data
				function byteLength(b64) {
					var lens = getLens(b64);
					var validLen = lens[0];
					var placeHoldersLen = lens[1];
					return ((validLen + placeHoldersLen) * 3) / 4 - placeHoldersLen;
				}

				function _byteLength(b64, validLen, placeHoldersLen) {
					return ((validLen + placeHoldersLen) * 3) / 4 - placeHoldersLen;
				}

				function toByteArray(b64) {
					var tmp;
					var lens = getLens(b64);
					var validLen = lens[0];
					var placeHoldersLen = lens[1];

					var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));

					var curByte = 0;

					// if there are placeholders, only get up to the last complete 4 chars
					var len = placeHoldersLen > 0 ? validLen - 4 : validLen;

					var i;
					for (i = 0; i < len; i += 4) {
						tmp =
							(revLookup[b64.charCodeAt(i)] << 18) |
							(revLookup[b64.charCodeAt(i + 1)] << 12) |
							(revLookup[b64.charCodeAt(i + 2)] << 6) |
							revLookup[b64.charCodeAt(i + 3)];
						arr[curByte++] = (tmp >> 16) & 0xff;
						arr[curByte++] = (tmp >> 8) & 0xff;
						arr[curByte++] = tmp & 0xff;
					}

					if (placeHoldersLen === 2) {
						tmp = (revLookup[b64.charCodeAt(i)] << 2) | (revLookup[b64.charCodeAt(i + 1)] >> 4);
						arr[curByte++] = tmp & 0xff;
					}

					if (placeHoldersLen === 1) {
						tmp =
							(revLookup[b64.charCodeAt(i)] << 10) |
							(revLookup[b64.charCodeAt(i + 1)] << 4) |
							(revLookup[b64.charCodeAt(i + 2)] >> 2);
						arr[curByte++] = (tmp >> 8) & 0xff;
						arr[curByte++] = tmp & 0xff;
					}

					return arr;
				}

				function tripletToBase64(num) {
					return (
						lookup[(num >> 18) & 0x3f] +
						lookup[(num >> 12) & 0x3f] +
						lookup[(num >> 6) & 0x3f] +
						lookup[num & 0x3f]
					);
				}

				function encodeChunk(uint8, start, end) {
					var tmp;
					var output = [];
					for (var i = start; i < end; i += 3) {
						tmp = ((uint8[i] << 16) & 0xff0000) + ((uint8[i + 1] << 8) & 0xff00) + (uint8[i + 2] & 0xff);
						output.push(tripletToBase64(tmp));
					}
					return output.join('');
				}

				function fromByteArray(uint8) {
					var tmp;
					var len = uint8.length;
					var extraBytes = len % 3; // if we have 1 byte left, pad 2 bytes
					var parts = [];
					var maxChunkLength = 16383; // must be multiple of 3

					// go through the array every three bytes, we'll deal with trailing stuff later
					for (var i = 0, len2 = len - extraBytes; i < len2; i += maxChunkLength) {
						parts.push(encodeChunk(uint8, i, i + maxChunkLength > len2 ? len2 : i + maxChunkLength));
					}

					// pad the end with zeros, but make sure to not forget the extra bytes
					if (extraBytes === 1) {
						tmp = uint8[len - 1];
						parts.push(lookup[tmp >> 2] + lookup[(tmp << 4) & 0x3f] + '==');
					} else if (extraBytes === 2) {
						tmp = (uint8[len - 2] << 8) + uint8[len - 1];
						parts.push(lookup[tmp >> 10] + lookup[(tmp >> 4) & 0x3f] + lookup[(tmp << 2) & 0x3f] + '=');
					}

					return parts.join('');
				}
			},
			{},
		],
		2: [function (require, module, exports) {}, {}],
		3: [
			function (require, module, exports) {
				(function (Buffer) {
					(function () {
						/*!
						 * The buffer module from node.js, for the browser.
						 *
						 * @author   Feross Aboukhadijeh <https://feross.org>
						 * @license  MIT
						 */
						/* eslint-disable no-proto */

						'use strict';

						var base64 = require('base64-js');
						var ieee754 = require('ieee754');

						exports.Buffer = Buffer;
						exports.SlowBuffer = SlowBuffer;
						exports.INSPECT_MAX_BYTES = 50;

						var K_MAX_LENGTH = 0x7fffffff;
						exports.kMaxLength = K_MAX_LENGTH;

						/**
						 * If `Buffer.TYPED_ARRAY_SUPPORT`:
						 *   === true    Use Uint8Array implementation (fastest)
						 *   === false   Print warning and recommend using `buffer` v4.x which has an Object
						 *               implementation (most compatible, even IE6)
						 *
						 * Browsers that support typed arrays are IE 10+, Firefox 4+, Chrome 7+, Safari 5.1+,
						 * Opera 11.6+, iOS 4.2+.
						 *
						 * We report that the browser does not support typed arrays if the are not subclassable
						 * using __proto__. Firefox 4-29 lacks support for adding new properties to `Uint8Array`
						 * (See: https://bugzilla.mozilla.org/show_bug.cgi?id=695438). IE 10 lacks support
						 * for __proto__ and has a buggy typed array implementation.
						 */
						Buffer.TYPED_ARRAY_SUPPORT = typedArraySupport();

						if (
							!Buffer.TYPED_ARRAY_SUPPORT &&
							typeof console !== 'undefined' &&
							typeof console.error === 'function'
						) {
							console.error(
								'This browser lacks typed array (Uint8Array) support which is required by ' +
									'`buffer` v5.x. Use `buffer` v4.x if you require old browser support.',
							);
						}

						function typedArraySupport() {
							// Can typed array instances can be augmented?
							try {
								var arr = new Uint8Array(1);
								arr.__proto__ = {
									__proto__: Uint8Array.prototype,
									foo: function () {
										return 42;
									},
								};
								return arr.foo() === 42;
							} catch (e) {
								return false;
							}
						}

						Object.defineProperty(Buffer.prototype, 'parent', {
							enumerable: true,
							get: function () {
								if (!Buffer.isBuffer(this)) return undefined;
								return this.buffer;
							},
						});

						Object.defineProperty(Buffer.prototype, 'offset', {
							enumerable: true,
							get: function () {
								if (!Buffer.isBuffer(this)) return undefined;
								return this.byteOffset;
							},
						});

						function createBuffer(length) {
							if (length > K_MAX_LENGTH) {
								throw new RangeError('The value "' + length + '" is invalid for option "size"');
							}
							// Return an augmented `Uint8Array` instance
							var buf = new Uint8Array(length);
							buf.__proto__ = Buffer.prototype;
							return buf;
						}

						/**
						 * The Buffer constructor returns instances of `Uint8Array` that have their
						 * prototype changed to `Buffer.prototype`. Furthermore, `Buffer` is a subclass of
						 * `Uint8Array`, so the returned instances will have all the node `Buffer` methods
						 * and the `Uint8Array` methods. Square bracket notation works as expected -- it
						 * returns a single octet.
						 *
						 * The `Uint8Array` prototype remains unmodified.
						 */

						function Buffer(arg, encodingOrOffset, length) {
							// Common case.
							if (typeof arg === 'number') {
								if (typeof encodingOrOffset === 'string') {
									throw new TypeError(
										'The "string" argument must be of type string. Received type number',
									);
								}
								return allocUnsafe(arg);
							}
							return from(arg, encodingOrOffset, length);
						}

						// Fix subarray() in ES2016. See: https://github.com/feross/buffer/pull/97
						if (
							typeof Symbol !== 'undefined' &&
							Symbol.species != null &&
							Buffer[Symbol.species] === Buffer
						) {
							Object.defineProperty(Buffer, Symbol.species, {
								value: null,
								configurable: true,
								enumerable: false,
								writable: false,
							});
						}

						Buffer.poolSize = 8192; // not used by this implementation

						function from(value, encodingOrOffset, length) {
							if (typeof value === 'string') {
								return fromString(value, encodingOrOffset);
							}

							if (ArrayBuffer.isView(value)) {
								return fromArrayLike(value);
							}

							if (value == null) {
								throw TypeError(
									'The first argument must be one of type string, Buffer, ArrayBuffer, Array, ' +
										'or Array-like Object. Received type ' +
										typeof value,
								);
							}

							if (isInstance(value, ArrayBuffer) || (value && isInstance(value.buffer, ArrayBuffer))) {
								return fromArrayBuffer(value, encodingOrOffset, length);
							}

							if (typeof value === 'number') {
								throw new TypeError(
									'The "value" argument must not be of type number. Received type number',
								);
							}

							var valueOf = value.valueOf && value.valueOf();
							if (valueOf != null && valueOf !== value) {
								return Buffer.from(valueOf, encodingOrOffset, length);
							}

							var b = fromObject(value);
							if (b) return b;

							if (
								typeof Symbol !== 'undefined' &&
								Symbol.toPrimitive != null &&
								typeof value[Symbol.toPrimitive] === 'function'
							) {
								return Buffer.from(value[Symbol.toPrimitive]('string'), encodingOrOffset, length);
							}

							throw new TypeError(
								'The first argument must be one of type string, Buffer, ArrayBuffer, Array, ' +
									'or Array-like Object. Received type ' +
									typeof value,
							);
						}

						/**
						 * Functionally equivalent to Buffer(arg, encoding) but throws a TypeError
						 * if value is a number.
						 * Buffer.from(str[, encoding])
						 * Buffer.from(array)
						 * Buffer.from(buffer)
						 * Buffer.from(arrayBuffer[, byteOffset[, length]])
						 **/
						Buffer.from = function (value, encodingOrOffset, length) {
							return from(value, encodingOrOffset, length);
						};

						// Note: Change prototype *after* Buffer.from is defined to workaround Chrome bug:
						// https://github.com/feross/buffer/pull/148
						Buffer.prototype.__proto__ = Uint8Array.prototype;
						Buffer.__proto__ = Uint8Array;

						function assertSize(size) {
							if (typeof size !== 'number') {
								throw new TypeError('"size" argument must be of type number');
							} else if (size < 0) {
								throw new RangeError('The value "' + size + '" is invalid for option "size"');
							}
						}

						function alloc(size, fill, encoding) {
							assertSize(size);
							if (size <= 0) {
								return createBuffer(size);
							}
							if (fill !== undefined) {
								// Only pay attention to encoding if it's a string. This
								// prevents accidentally sending in a number that would
								// be interpretted as a start offset.
								return typeof encoding === 'string'
									? createBuffer(size).fill(fill, encoding)
									: createBuffer(size).fill(fill);
							}
							return createBuffer(size);
						}

						/**
						 * Creates a new filled Buffer instance.
						 * alloc(size[, fill[, encoding]])
						 **/
						Buffer.alloc = function (size, fill, encoding) {
							return alloc(size, fill, encoding);
						};

						function allocUnsafe(size) {
							assertSize(size);
							return createBuffer(size < 0 ? 0 : checked(size) | 0);
						}

						/**
						 * Equivalent to Buffer(num), by default creates a non-zero-filled Buffer instance.
						 * */
						Buffer.allocUnsafe = function (size) {
							return allocUnsafe(size);
						};
						/**
						 * Equivalent to SlowBuffer(num), by default creates a non-zero-filled Buffer instance.
						 */
						Buffer.allocUnsafeSlow = function (size) {
							return allocUnsafe(size);
						};

						function fromString(string, encoding) {
							if (typeof encoding !== 'string' || encoding === '') {
								encoding = 'utf8';
							}

							if (!Buffer.isEncoding(encoding)) {
								throw new TypeError('Unknown encoding: ' + encoding);
							}

							var length = byteLength(string, encoding) | 0;
							var buf = createBuffer(length);

							var actual = buf.write(string, encoding);

							if (actual !== length) {
								// Writing a hex string, for example, that contains invalid characters will
								// cause everything after the first invalid character to be ignored. (e.g.
								// 'abxxcd' will be treated as 'ab')
								buf = buf.slice(0, actual);
							}

							return buf;
						}

						function fromArrayLike(array) {
							var length = array.length < 0 ? 0 : checked(array.length) | 0;
							var buf = createBuffer(length);
							for (var i = 0; i < length; i += 1) {
								buf[i] = array[i] & 255;
							}
							return buf;
						}

						function fromArrayBuffer(array, byteOffset, length) {
							if (byteOffset < 0 || array.byteLength < byteOffset) {
								throw new RangeError('"offset" is outside of buffer bounds');
							}

							if (array.byteLength < byteOffset + (length || 0)) {
								throw new RangeError('"length" is outside of buffer bounds');
							}

							var buf;
							if (byteOffset === undefined && length === undefined) {
								buf = new Uint8Array(array);
							} else if (length === undefined) {
								buf = new Uint8Array(array, byteOffset);
							} else {
								buf = new Uint8Array(array, byteOffset, length);
							}

							// Return an augmented `Uint8Array` instance
							buf.__proto__ = Buffer.prototype;
							return buf;
						}

						function fromObject(obj) {
							if (Buffer.isBuffer(obj)) {
								var len = checked(obj.length) | 0;
								var buf = createBuffer(len);

								if (buf.length === 0) {
									return buf;
								}

								obj.copy(buf, 0, 0, len);
								return buf;
							}

							if (obj.length !== undefined) {
								if (typeof obj.length !== 'number' || numberIsNaN(obj.length)) {
									return createBuffer(0);
								}
								return fromArrayLike(obj);
							}

							if (obj.type === 'Buffer' && Array.isArray(obj.data)) {
								return fromArrayLike(obj.data);
							}
						}

						function checked(length) {
							// Note: cannot use `length < K_MAX_LENGTH` here because that fails when
							// length is NaN (which is otherwise coerced to zero.)
							if (length >= K_MAX_LENGTH) {
								throw new RangeError(
									'Attempt to allocate Buffer larger than maximum ' +
										'size: 0x' +
										K_MAX_LENGTH.toString(16) +
										' bytes',
								);
							}
							return length | 0;
						}

						function SlowBuffer(length) {
							if (+length != length) {
								// eslint-disable-line eqeqeq
								length = 0;
							}
							return Buffer.alloc(+length);
						}

						Buffer.isBuffer = function isBuffer(b) {
							return b != null && b._isBuffer === true && b !== Buffer.prototype; // so Buffer.isBuffer(Buffer.prototype) will be false
						};

						Buffer.compare = function compare(a, b) {
							if (isInstance(a, Uint8Array)) a = Buffer.from(a, a.offset, a.byteLength);
							if (isInstance(b, Uint8Array)) b = Buffer.from(b, b.offset, b.byteLength);
							if (!Buffer.isBuffer(a) || !Buffer.isBuffer(b)) {
								throw new TypeError(
									'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array',
								);
							}

							if (a === b) return 0;

							var x = a.length;
							var y = b.length;

							for (var i = 0, len = Math.min(x, y); i < len; ++i) {
								if (a[i] !== b[i]) {
									x = a[i];
									y = b[i];
									break;
								}
							}

							if (x < y) return -1;
							if (y < x) return 1;
							return 0;
						};

						Buffer.isEncoding = function isEncoding(encoding) {
							switch (String(encoding).toLowerCase()) {
								case 'hex':
								case 'utf8':
								case 'utf-8':
								case 'ascii':
								case 'latin1':
								case 'binary':
								case 'base64':
								case 'ucs2':
								case 'ucs-2':
								case 'utf16le':
								case 'utf-16le':
									return true;
								default:
									return false;
							}
						};

						Buffer.concat = function concat(list, length) {
							if (!Array.isArray(list)) {
								throw new TypeError('"list" argument must be an Array of Buffers');
							}

							if (list.length === 0) {
								return Buffer.alloc(0);
							}

							var i;
							if (length === undefined) {
								length = 0;
								for (i = 0; i < list.length; ++i) {
									length += list[i].length;
								}
							}

							var buffer = Buffer.allocUnsafe(length);
							var pos = 0;
							for (i = 0; i < list.length; ++i) {
								var buf = list[i];
								if (isInstance(buf, Uint8Array)) {
									buf = Buffer.from(buf);
								}
								if (!Buffer.isBuffer(buf)) {
									throw new TypeError('"list" argument must be an Array of Buffers');
								}
								buf.copy(buffer, pos);
								pos += buf.length;
							}
							return buffer;
						};

						function byteLength(string, encoding) {
							if (Buffer.isBuffer(string)) {
								return string.length;
							}
							if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
								return string.byteLength;
							}
							if (typeof string !== 'string') {
								throw new TypeError(
									'The "string" argument must be one of type string, Buffer, or ArrayBuffer. ' +
										'Received type ' +
										typeof string,
								);
							}

							var len = string.length;
							var mustMatch = arguments.length > 2 && arguments[2] === true;
							if (!mustMatch && len === 0) return 0;

							// Use a for loop to avoid recursion
							var loweredCase = false;
							for (;;) {
								switch (encoding) {
									case 'ascii':
									case 'latin1':
									case 'binary':
										return len;
									case 'utf8':
									case 'utf-8':
										return utf8ToBytes(string).length;
									case 'ucs2':
									case 'ucs-2':
									case 'utf16le':
									case 'utf-16le':
										return len * 2;
									case 'hex':
										return len >>> 1;
									case 'base64':
										return base64ToBytes(string).length;
									default:
										if (loweredCase) {
											return mustMatch ? -1 : utf8ToBytes(string).length; // assume utf8
										}
										encoding = ('' + encoding).toLowerCase();
										loweredCase = true;
								}
							}
						}
						Buffer.byteLength = byteLength;

						function slowToString(encoding, start, end) {
							var loweredCase = false;

							// No need to verify that "this.length <= MAX_UINT32" since it's a read-only
							// property of a typed array.

							// This behaves neither like String nor Uint8Array in that we set start/end
							// to their upper/lower bounds if the value passed is out of range.
							// undefined is handled specially as per ECMA-262 6th Edition,
							// Section 13.3.3.7 Runtime Semantics: KeyedBindingInitialization.
							if (start === undefined || start < 0) {
								start = 0;
							}
							// Return early if start > this.length. Done here to prevent potential uint32
							// coercion fail below.
							if (start > this.length) {
								return '';
							}

							if (end === undefined || end > this.length) {
								end = this.length;
							}

							if (end <= 0) {
								return '';
							}

							// Force coersion to uint32. This will also coerce falsey/NaN values to 0.
							end >>>= 0;
							start >>>= 0;

							if (end <= start) {
								return '';
							}

							if (!encoding) encoding = 'utf8';

							while (true) {
								switch (encoding) {
									case 'hex':
										return hexSlice(this, start, end);

									case 'utf8':
									case 'utf-8':
										return utf8Slice(this, start, end);

									case 'ascii':
										return asciiSlice(this, start, end);

									case 'latin1':
									case 'binary':
										return latin1Slice(this, start, end);

									case 'base64':
										return base64Slice(this, start, end);

									case 'ucs2':
									case 'ucs-2':
									case 'utf16le':
									case 'utf-16le':
										return utf16leSlice(this, start, end);

									default:
										if (loweredCase) throw new TypeError('Unknown encoding: ' + encoding);
										encoding = (encoding + '').toLowerCase();
										loweredCase = true;
								}
							}
						}

						// This property is used by `Buffer.isBuffer` (and the `is-buffer` npm package)
						// to detect a Buffer instance. It's not possible to use `instanceof Buffer`
						// reliably in a browserify context because there could be multiple different
						// copies of the 'buffer' package in use. This method works even for Buffer
						// instances that were created from another copy of the `buffer` package.
						// See: https://github.com/feross/buffer/issues/154
						Buffer.prototype._isBuffer = true;

						function swap(b, n, m) {
							var i = b[n];
							b[n] = b[m];
							b[m] = i;
						}

						Buffer.prototype.swap16 = function swap16() {
							var len = this.length;
							if (len % 2 !== 0) {
								throw new RangeError('Buffer size must be a multiple of 16-bits');
							}
							for (var i = 0; i < len; i += 2) {
								swap(this, i, i + 1);
							}
							return this;
						};

						Buffer.prototype.swap32 = function swap32() {
							var len = this.length;
							if (len % 4 !== 0) {
								throw new RangeError('Buffer size must be a multiple of 32-bits');
							}
							for (var i = 0; i < len; i += 4) {
								swap(this, i, i + 3);
								swap(this, i + 1, i + 2);
							}
							return this;
						};

						Buffer.prototype.swap64 = function swap64() {
							var len = this.length;
							if (len % 8 !== 0) {
								throw new RangeError('Buffer size must be a multiple of 64-bits');
							}
							for (var i = 0; i < len; i += 8) {
								swap(this, i, i + 7);
								swap(this, i + 1, i + 6);
								swap(this, i + 2, i + 5);
								swap(this, i + 3, i + 4);
							}
							return this;
						};

						Buffer.prototype.toString = function toString() {
							var length = this.length;
							if (length === 0) return '';
							if (arguments.length === 0) return utf8Slice(this, 0, length);
							return slowToString.apply(this, arguments);
						};

						Buffer.prototype.toLocaleString = Buffer.prototype.toString;

						Buffer.prototype.equals = function equals(b) {
							if (!Buffer.isBuffer(b)) throw new TypeError('Argument must be a Buffer');
							if (this === b) return true;
							return Buffer.compare(this, b) === 0;
						};

						Buffer.prototype.inspect = function inspect() {
							var str = '';
							var max = exports.INSPECT_MAX_BYTES;
							str = this.toString('hex', 0, max)
								.replace(/(.{2})/g, '$1 ')
								.trim();
							if (this.length > max) str += ' ... ';
							return '<Buffer ' + str + '>';
						};

						Buffer.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
							if (isInstance(target, Uint8Array)) {
								target = Buffer.from(target, target.offset, target.byteLength);
							}
							if (!Buffer.isBuffer(target)) {
								throw new TypeError(
									'The "target" argument must be one of type Buffer or Uint8Array. ' +
										'Received type ' +
										typeof target,
								);
							}

							if (start === undefined) {
								start = 0;
							}
							if (end === undefined) {
								end = target ? target.length : 0;
							}
							if (thisStart === undefined) {
								thisStart = 0;
							}
							if (thisEnd === undefined) {
								thisEnd = this.length;
							}

							if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
								throw new RangeError('out of range index');
							}

							if (thisStart >= thisEnd && start >= end) {
								return 0;
							}
							if (thisStart >= thisEnd) {
								return -1;
							}
							if (start >= end) {
								return 1;
							}

							start >>>= 0;
							end >>>= 0;
							thisStart >>>= 0;
							thisEnd >>>= 0;

							if (this === target) return 0;

							var x = thisEnd - thisStart;
							var y = end - start;
							var len = Math.min(x, y);

							var thisCopy = this.slice(thisStart, thisEnd);
							var targetCopy = target.slice(start, end);

							for (var i = 0; i < len; ++i) {
								if (thisCopy[i] !== targetCopy[i]) {
									x = thisCopy[i];
									y = targetCopy[i];
									break;
								}
							}

							if (x < y) return -1;
							if (y < x) return 1;
							return 0;
						};

						// Finds either the first index of `val` in `buffer` at offset >= `byteOffset`,
						// OR the last index of `val` in `buffer` at offset <= `byteOffset`.
						//
						// Arguments:
						// - buffer - a Buffer to search
						// - val - a string, Buffer, or number
						// - byteOffset - an index into `buffer`; will be clamped to an int32
						// - encoding - an optional encoding, relevant is val is a string
						// - dir - true for indexOf, false for lastIndexOf
						function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
							// Empty buffer means no match
							if (buffer.length === 0) return -1;

							// Normalize byteOffset
							if (typeof byteOffset === 'string') {
								encoding = byteOffset;
								byteOffset = 0;
							} else if (byteOffset > 0x7fffffff) {
								byteOffset = 0x7fffffff;
							} else if (byteOffset < -0x80000000) {
								byteOffset = -0x80000000;
							}
							byteOffset = +byteOffset; // Coerce to Number.
							if (numberIsNaN(byteOffset)) {
								// byteOffset: it it's undefined, null, NaN, "foo", etc, search whole buffer
								byteOffset = dir ? 0 : buffer.length - 1;
							}

							// Normalize byteOffset: negative offsets start from the end of the buffer
							if (byteOffset < 0) byteOffset = buffer.length + byteOffset;
							if (byteOffset >= buffer.length) {
								if (dir) return -1;
								else byteOffset = buffer.length - 1;
							} else if (byteOffset < 0) {
								if (dir) byteOffset = 0;
								else return -1;
							}

							// Normalize val
							if (typeof val === 'string') {
								val = Buffer.from(val, encoding);
							}

							// Finally, search either indexOf (if dir is true) or lastIndexOf
							if (Buffer.isBuffer(val)) {
								// Special case: looking for empty string/buffer always fails
								if (val.length === 0) {
									return -1;
								}
								return arrayIndexOf(buffer, val, byteOffset, encoding, dir);
							} else if (typeof val === 'number') {
								val = val & 0xff; // Search for a byte value [0-255]
								if (typeof Uint8Array.prototype.indexOf === 'function') {
									if (dir) {
										return Uint8Array.prototype.indexOf.call(buffer, val, byteOffset);
									} else {
										return Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset);
									}
								}
								return arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
							}

							throw new TypeError('val must be string, number or Buffer');
						}

						function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
							var indexSize = 1;
							var arrLength = arr.length;
							var valLength = val.length;

							if (encoding !== undefined) {
								encoding = String(encoding).toLowerCase();
								if (
									encoding === 'ucs2' ||
									encoding === 'ucs-2' ||
									encoding === 'utf16le' ||
									encoding === 'utf-16le'
								) {
									if (arr.length < 2 || val.length < 2) {
										return -1;
									}
									indexSize = 2;
									arrLength /= 2;
									valLength /= 2;
									byteOffset /= 2;
								}
							}

							function read(buf, i) {
								if (indexSize === 1) {
									return buf[i];
								} else {
									return buf.readUInt16BE(i * indexSize);
								}
							}

							var i;
							if (dir) {
								var foundIndex = -1;
								for (i = byteOffset; i < arrLength; i++) {
									if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
										if (foundIndex === -1) foundIndex = i;
										if (i - foundIndex + 1 === valLength) return foundIndex * indexSize;
									} else {
										if (foundIndex !== -1) i -= i - foundIndex;
										foundIndex = -1;
									}
								}
							} else {
								if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
								for (i = byteOffset; i >= 0; i--) {
									var found = true;
									for (var j = 0; j < valLength; j++) {
										if (read(arr, i + j) !== read(val, j)) {
											found = false;
											break;
										}
									}
									if (found) return i;
								}
							}

							return -1;
						}

						Buffer.prototype.includes = function includes(val, byteOffset, encoding) {
							return this.indexOf(val, byteOffset, encoding) !== -1;
						};

						Buffer.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
							return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
						};

						Buffer.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
							return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
						};

						function hexWrite(buf, string, offset, length) {
							offset = Number(offset) || 0;
							var remaining = buf.length - offset;
							if (!length) {
								length = remaining;
							} else {
								length = Number(length);
								if (length > remaining) {
									length = remaining;
								}
							}

							var strLen = string.length;

							if (length > strLen / 2) {
								length = strLen / 2;
							}
							for (var i = 0; i < length; ++i) {
								var parsed = parseInt(string.substr(i * 2, 2), 16);
								if (numberIsNaN(parsed)) return i;
								buf[offset + i] = parsed;
							}
							return i;
						}

						function utf8Write(buf, string, offset, length) {
							return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
						}

						function asciiWrite(buf, string, offset, length) {
							return blitBuffer(asciiToBytes(string), buf, offset, length);
						}

						function latin1Write(buf, string, offset, length) {
							return asciiWrite(buf, string, offset, length);
						}

						function base64Write(buf, string, offset, length) {
							return blitBuffer(base64ToBytes(string), buf, offset, length);
						}

						function ucs2Write(buf, string, offset, length) {
							return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
						}

						Buffer.prototype.write = function write(string, offset, length, encoding) {
							// Buffer#write(string)
							if (offset === undefined) {
								encoding = 'utf8';
								length = this.length;
								offset = 0;
								// Buffer#write(string, encoding)
							} else if (length === undefined && typeof offset === 'string') {
								encoding = offset;
								length = this.length;
								offset = 0;
								// Buffer#write(string, offset[, length][, encoding])
							} else if (isFinite(offset)) {
								offset = offset >>> 0;
								if (isFinite(length)) {
									length = length >>> 0;
									if (encoding === undefined) encoding = 'utf8';
								} else {
									encoding = length;
									length = undefined;
								}
							} else {
								throw new Error(
									'Buffer.write(string, encoding, offset[, length]) is no longer supported',
								);
							}

							var remaining = this.length - offset;
							if (length === undefined || length > remaining) length = remaining;

							if ((string.length > 0 && (length < 0 || offset < 0)) || offset > this.length) {
								throw new RangeError('Attempt to write outside buffer bounds');
							}

							if (!encoding) encoding = 'utf8';

							var loweredCase = false;
							for (;;) {
								switch (encoding) {
									case 'hex':
										return hexWrite(this, string, offset, length);

									case 'utf8':
									case 'utf-8':
										return utf8Write(this, string, offset, length);

									case 'ascii':
										return asciiWrite(this, string, offset, length);

									case 'latin1':
									case 'binary':
										return latin1Write(this, string, offset, length);

									case 'base64':
										// Warning: maxLength not taken into account in base64Write
										return base64Write(this, string, offset, length);

									case 'ucs2':
									case 'ucs-2':
									case 'utf16le':
									case 'utf-16le':
										return ucs2Write(this, string, offset, length);

									default:
										if (loweredCase) throw new TypeError('Unknown encoding: ' + encoding);
										encoding = ('' + encoding).toLowerCase();
										loweredCase = true;
								}
							}
						};

						Buffer.prototype.toJSON = function toJSON() {
							return {
								type: 'Buffer',
								data: Array.prototype.slice.call(this._arr || this, 0),
							};
						};

						function base64Slice(buf, start, end) {
							if (start === 0 && end === buf.length) {
								return base64.fromByteArray(buf);
							} else {
								return base64.fromByteArray(buf.slice(start, end));
							}
						}

						function utf8Slice(buf, start, end) {
							end = Math.min(buf.length, end);
							var res = [];

							var i = start;
							while (i < end) {
								var firstByte = buf[i];
								var codePoint = null;
								var bytesPerSequence =
									firstByte > 0xef ? 4 : firstByte > 0xdf ? 3 : firstByte > 0xbf ? 2 : 1;

								if (i + bytesPerSequence <= end) {
									var secondByte, thirdByte, fourthByte, tempCodePoint;

									switch (bytesPerSequence) {
										case 1:
											if (firstByte < 0x80) {
												codePoint = firstByte;
											}
											break;
										case 2:
											secondByte = buf[i + 1];
											if ((secondByte & 0xc0) === 0x80) {
												tempCodePoint = ((firstByte & 0x1f) << 0x6) | (secondByte & 0x3f);
												if (tempCodePoint > 0x7f) {
													codePoint = tempCodePoint;
												}
											}
											break;
										case 3:
											secondByte = buf[i + 1];
											thirdByte = buf[i + 2];
											if ((secondByte & 0xc0) === 0x80 && (thirdByte & 0xc0) === 0x80) {
												tempCodePoint =
													((firstByte & 0xf) << 0xc) |
													((secondByte & 0x3f) << 0x6) |
													(thirdByte & 0x3f);
												if (
													tempCodePoint > 0x7ff &&
													(tempCodePoint < 0xd800 || tempCodePoint > 0xdfff)
												) {
													codePoint = tempCodePoint;
												}
											}
											break;
										case 4:
											secondByte = buf[i + 1];
											thirdByte = buf[i + 2];
											fourthByte = buf[i + 3];
											if (
												(secondByte & 0xc0) === 0x80 &&
												(thirdByte & 0xc0) === 0x80 &&
												(fourthByte & 0xc0) === 0x80
											) {
												tempCodePoint =
													((firstByte & 0xf) << 0x12) |
													((secondByte & 0x3f) << 0xc) |
													((thirdByte & 0x3f) << 0x6) |
													(fourthByte & 0x3f);
												if (tempCodePoint > 0xffff && tempCodePoint < 0x110000) {
													codePoint = tempCodePoint;
												}
											}
									}
								}

								if (codePoint === null) {
									// we did not generate a valid codePoint so insert a
									// replacement char (U+FFFD) and advance only 1 byte
									codePoint = 0xfffd;
									bytesPerSequence = 1;
								} else if (codePoint > 0xffff) {
									// encode to utf16 (surrogate pair dance)
									codePoint -= 0x10000;
									res.push(((codePoint >>> 10) & 0x3ff) | 0xd800);
									codePoint = 0xdc00 | (codePoint & 0x3ff);
								}

								res.push(codePoint);
								i += bytesPerSequence;
							}

							return decodeCodePointsArray(res);
						}

						// Based on http://stackoverflow.com/a/22747272/680742, the browser with
						// the lowest limit is Chrome, with 0x10000 args.
						// We go 1 magnitude less, for safety
						var MAX_ARGUMENTS_LENGTH = 0x1000;

						function decodeCodePointsArray(codePoints) {
							var len = codePoints.length;
							if (len <= MAX_ARGUMENTS_LENGTH) {
								return String.fromCharCode.apply(String, codePoints); // avoid extra slice()
							}

							// Decode in chunks to avoid "call stack size exceeded".
							var res = '';
							var i = 0;
							while (i < len) {
								res += String.fromCharCode.apply(
									String,
									codePoints.slice(i, (i += MAX_ARGUMENTS_LENGTH)),
								);
							}
							return res;
						}

						function asciiSlice(buf, start, end) {
							var ret = '';
							end = Math.min(buf.length, end);

							for (var i = start; i < end; ++i) {
								ret += String.fromCharCode(buf[i] & 0x7f);
							}
							return ret;
						}

						function latin1Slice(buf, start, end) {
							var ret = '';
							end = Math.min(buf.length, end);

							for (var i = start; i < end; ++i) {
								ret += String.fromCharCode(buf[i]);
							}
							return ret;
						}

						function hexSlice(buf, start, end) {
							var len = buf.length;

							if (!start || start < 0) start = 0;
							if (!end || end < 0 || end > len) end = len;

							var out = '';
							for (var i = start; i < end; ++i) {
								out += toHex(buf[i]);
							}
							return out;
						}

						function utf16leSlice(buf, start, end) {
							var bytes = buf.slice(start, end);
							var res = '';
							for (var i = 0; i < bytes.length; i += 2) {
								res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
							}
							return res;
						}

						Buffer.prototype.slice = function slice(start, end) {
							var len = this.length;
							start = ~~start;
							end = end === undefined ? len : ~~end;

							if (start < 0) {
								start += len;
								if (start < 0) start = 0;
							} else if (start > len) {
								start = len;
							}

							if (end < 0) {
								end += len;
								if (end < 0) end = 0;
							} else if (end > len) {
								end = len;
							}

							if (end < start) end = start;

							var newBuf = this.subarray(start, end);
							// Return an augmented `Uint8Array` instance
							newBuf.__proto__ = Buffer.prototype;
							return newBuf;
						};

						/*
						 * Need to make sure that buffer isn't trying to write out of bounds.
						 */
						function checkOffset(offset, ext, length) {
							if (offset % 1 !== 0 || offset < 0) throw new RangeError('offset is not uint');
							if (offset + ext > length) throw new RangeError('Trying to access beyond buffer length');
						}

						Buffer.prototype.readUIntLE = function readUIntLE(offset, byteLength, noAssert) {
							offset = offset >>> 0;
							byteLength = byteLength >>> 0;
							if (!noAssert) checkOffset(offset, byteLength, this.length);

							var val = this[offset];
							var mul = 1;
							var i = 0;
							while (++i < byteLength && (mul *= 0x100)) {
								val += this[offset + i] * mul;
							}

							return val;
						};

						Buffer.prototype.readUIntBE = function readUIntBE(offset, byteLength, noAssert) {
							offset = offset >>> 0;
							byteLength = byteLength >>> 0;
							if (!noAssert) {
								checkOffset(offset, byteLength, this.length);
							}

							var val = this[offset + --byteLength];
							var mul = 1;
							while (byteLength > 0 && (mul *= 0x100)) {
								val += this[offset + --byteLength] * mul;
							}

							return val;
						};

						Buffer.prototype.readUInt8 = function readUInt8(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 1, this.length);
							return this[offset];
						};

						Buffer.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 2, this.length);
							return this[offset] | (this[offset + 1] << 8);
						};

						Buffer.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 2, this.length);
							return (this[offset] << 8) | this[offset + 1];
						};

						Buffer.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 4, this.length);

							return (
								(this[offset] | (this[offset + 1] << 8) | (this[offset + 2] << 16)) +
								this[offset + 3] * 0x1000000
							);
						};

						Buffer.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 4, this.length);

							return (
								this[offset] * 0x1000000 +
								((this[offset + 1] << 16) | (this[offset + 2] << 8) | this[offset + 3])
							);
						};

						Buffer.prototype.readIntLE = function readIntLE(offset, byteLength, noAssert) {
							offset = offset >>> 0;
							byteLength = byteLength >>> 0;
							if (!noAssert) checkOffset(offset, byteLength, this.length);

							var val = this[offset];
							var mul = 1;
							var i = 0;
							while (++i < byteLength && (mul *= 0x100)) {
								val += this[offset + i] * mul;
							}
							mul *= 0x80;

							if (val >= mul) val -= Math.pow(2, 8 * byteLength);

							return val;
						};

						Buffer.prototype.readIntBE = function readIntBE(offset, byteLength, noAssert) {
							offset = offset >>> 0;
							byteLength = byteLength >>> 0;
							if (!noAssert) checkOffset(offset, byteLength, this.length);

							var i = byteLength;
							var mul = 1;
							var val = this[offset + --i];
							while (i > 0 && (mul *= 0x100)) {
								val += this[offset + --i] * mul;
							}
							mul *= 0x80;

							if (val >= mul) val -= Math.pow(2, 8 * byteLength);

							return val;
						};

						Buffer.prototype.readInt8 = function readInt8(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 1, this.length);
							if (!(this[offset] & 0x80)) return this[offset];
							return (0xff - this[offset] + 1) * -1;
						};

						Buffer.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 2, this.length);
							var val = this[offset] | (this[offset + 1] << 8);
							return val & 0x8000 ? val | 0xffff0000 : val;
						};

						Buffer.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 2, this.length);
							var val = this[offset + 1] | (this[offset] << 8);
							return val & 0x8000 ? val | 0xffff0000 : val;
						};

						Buffer.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 4, this.length);

							return (
								this[offset] |
								(this[offset + 1] << 8) |
								(this[offset + 2] << 16) |
								(this[offset + 3] << 24)
							);
						};

						Buffer.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 4, this.length);

							return (
								(this[offset] << 24) |
								(this[offset + 1] << 16) |
								(this[offset + 2] << 8) |
								this[offset + 3]
							);
						};

						Buffer.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 4, this.length);
							return ieee754.read(this, offset, true, 23, 4);
						};

						Buffer.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 4, this.length);
							return ieee754.read(this, offset, false, 23, 4);
						};

						Buffer.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 8, this.length);
							return ieee754.read(this, offset, true, 52, 8);
						};

						Buffer.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
							offset = offset >>> 0;
							if (!noAssert) checkOffset(offset, 8, this.length);
							return ieee754.read(this, offset, false, 52, 8);
						};

						function checkInt(buf, value, offset, ext, max, min) {
							if (!Buffer.isBuffer(buf))
								throw new TypeError('"buffer" argument must be a Buffer instance');
							if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
							if (offset + ext > buf.length) throw new RangeError('Index out of range');
						}

						Buffer.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength, noAssert) {
							value = +value;
							offset = offset >>> 0;
							byteLength = byteLength >>> 0;
							if (!noAssert) {
								var maxBytes = Math.pow(2, 8 * byteLength) - 1;
								checkInt(this, value, offset, byteLength, maxBytes, 0);
							}

							var mul = 1;
							var i = 0;
							this[offset] = value & 0xff;
							while (++i < byteLength && (mul *= 0x100)) {
								this[offset + i] = (value / mul) & 0xff;
							}

							return offset + byteLength;
						};

						Buffer.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength, noAssert) {
							value = +value;
							offset = offset >>> 0;
							byteLength = byteLength >>> 0;
							if (!noAssert) {
								var maxBytes = Math.pow(2, 8 * byteLength) - 1;
								checkInt(this, value, offset, byteLength, maxBytes, 0);
							}

							var i = byteLength - 1;
							var mul = 1;
							this[offset + i] = value & 0xff;
							while (--i >= 0 && (mul *= 0x100)) {
								this[offset + i] = (value / mul) & 0xff;
							}

							return offset + byteLength;
						};

						Buffer.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 1, 0xff, 0);
							this[offset] = value & 0xff;
							return offset + 1;
						};

						Buffer.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 2, 0xffff, 0);
							this[offset] = value & 0xff;
							this[offset + 1] = value >>> 8;
							return offset + 2;
						};

						Buffer.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 2, 0xffff, 0);
							this[offset] = value >>> 8;
							this[offset + 1] = value & 0xff;
							return offset + 2;
						};

						Buffer.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 4, 0xffffffff, 0);
							this[offset + 3] = value >>> 24;
							this[offset + 2] = value >>> 16;
							this[offset + 1] = value >>> 8;
							this[offset] = value & 0xff;
							return offset + 4;
						};

						Buffer.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 4, 0xffffffff, 0);
							this[offset] = value >>> 24;
							this[offset + 1] = value >>> 16;
							this[offset + 2] = value >>> 8;
							this[offset + 3] = value & 0xff;
							return offset + 4;
						};

						Buffer.prototype.writeIntLE = function writeIntLE(value, offset, byteLength, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) {
								var limit = Math.pow(2, 8 * byteLength - 1);

								checkInt(this, value, offset, byteLength, limit - 1, -limit);
							}

							var i = 0;
							var mul = 1;
							var sub = 0;
							this[offset] = value & 0xff;
							while (++i < byteLength && (mul *= 0x100)) {
								if (value < 0 && sub === 0 && this[offset + i - 1] !== 0) {
									sub = 1;
								}
								this[offset + i] = (((value / mul) >> 0) - sub) & 0xff;
							}

							return offset + byteLength;
						};

						Buffer.prototype.writeIntBE = function writeIntBE(value, offset, byteLength, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) {
								var limit = Math.pow(2, 8 * byteLength - 1);

								checkInt(this, value, offset, byteLength, limit - 1, -limit);
							}

							var i = byteLength - 1;
							var mul = 1;
							var sub = 0;
							this[offset + i] = value & 0xff;
							while (--i >= 0 && (mul *= 0x100)) {
								if (value < 0 && sub === 0 && this[offset + i + 1] !== 0) {
									sub = 1;
								}
								this[offset + i] = (((value / mul) >> 0) - sub) & 0xff;
							}

							return offset + byteLength;
						};

						Buffer.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 1, 0x7f, -0x80);
							if (value < 0) value = 0xff + value + 1;
							this[offset] = value & 0xff;
							return offset + 1;
						};

						Buffer.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 2, 0x7fff, -0x8000);
							this[offset] = value & 0xff;
							this[offset + 1] = value >>> 8;
							return offset + 2;
						};

						Buffer.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 2, 0x7fff, -0x8000);
							this[offset] = value >>> 8;
							this[offset + 1] = value & 0xff;
							return offset + 2;
						};

						Buffer.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 4, 0x7fffffff, -0x80000000);
							this[offset] = value & 0xff;
							this[offset + 1] = value >>> 8;
							this[offset + 2] = value >>> 16;
							this[offset + 3] = value >>> 24;
							return offset + 4;
						};

						Buffer.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) checkInt(this, value, offset, 4, 0x7fffffff, -0x80000000);
							if (value < 0) value = 0xffffffff + value + 1;
							this[offset] = value >>> 24;
							this[offset + 1] = value >>> 16;
							this[offset + 2] = value >>> 8;
							this[offset + 3] = value & 0xff;
							return offset + 4;
						};

						function checkIEEE754(buf, value, offset, ext, max, min) {
							if (offset + ext > buf.length) throw new RangeError('Index out of range');
							if (offset < 0) throw new RangeError('Index out of range');
						}

						function writeFloat(buf, value, offset, littleEndian, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) {
								checkIEEE754(buf, value, offset, 4, 3.4028234663852886e38, -3.4028234663852886e38);
							}
							ieee754.write(buf, value, offset, littleEndian, 23, 4);
							return offset + 4;
						}

						Buffer.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
							return writeFloat(this, value, offset, true, noAssert);
						};

						Buffer.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
							return writeFloat(this, value, offset, false, noAssert);
						};

						function writeDouble(buf, value, offset, littleEndian, noAssert) {
							value = +value;
							offset = offset >>> 0;
							if (!noAssert) {
								checkIEEE754(buf, value, offset, 8, 1.7976931348623157e308, -1.7976931348623157e308);
							}
							ieee754.write(buf, value, offset, littleEndian, 52, 8);
							return offset + 8;
						}

						Buffer.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
							return writeDouble(this, value, offset, true, noAssert);
						};

						Buffer.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
							return writeDouble(this, value, offset, false, noAssert);
						};

						// copy(targetBuffer, targetStart=0, sourceStart=0, sourceEnd=buffer.length)
						Buffer.prototype.copy = function copy(target, targetStart, start, end) {
							if (!Buffer.isBuffer(target)) throw new TypeError('argument should be a Buffer');
							if (!start) start = 0;
							if (!end && end !== 0) end = this.length;
							if (targetStart >= target.length) targetStart = target.length;
							if (!targetStart) targetStart = 0;
							if (end > 0 && end < start) end = start;

							// Copy 0 bytes; we're done
							if (end === start) return 0;
							if (target.length === 0 || this.length === 0) return 0;

							// Fatal error conditions
							if (targetStart < 0) {
								throw new RangeError('targetStart out of bounds');
							}
							if (start < 0 || start >= this.length) throw new RangeError('Index out of range');
							if (end < 0) throw new RangeError('sourceEnd out of bounds');

							// Are we oob?
							if (end > this.length) end = this.length;
							if (target.length - targetStart < end - start) {
								end = target.length - targetStart + start;
							}

							var len = end - start;

							if (this === target && typeof Uint8Array.prototype.copyWithin === 'function') {
								// Use built-in when available, missing from IE11
								this.copyWithin(targetStart, start, end);
							} else if (this === target && start < targetStart && targetStart < end) {
								// descending copy from end
								for (var i = len - 1; i >= 0; --i) {
									target[i + targetStart] = this[i + start];
								}
							} else {
								Uint8Array.prototype.set.call(target, this.subarray(start, end), targetStart);
							}

							return len;
						};

						// Usage:
						//    buffer.fill(number[, offset[, end]])
						//    buffer.fill(buffer[, offset[, end]])
						//    buffer.fill(string[, offset[, end]][, encoding])
						Buffer.prototype.fill = function fill(val, start, end, encoding) {
							// Handle string cases:
							if (typeof val === 'string') {
								if (typeof start === 'string') {
									encoding = start;
									start = 0;
									end = this.length;
								} else if (typeof end === 'string') {
									encoding = end;
									end = this.length;
								}
								if (encoding !== undefined && typeof encoding !== 'string') {
									throw new TypeError('encoding must be a string');
								}
								if (typeof encoding === 'string' && !Buffer.isEncoding(encoding)) {
									throw new TypeError('Unknown encoding: ' + encoding);
								}
								if (val.length === 1) {
									var code = val.charCodeAt(0);
									if ((encoding === 'utf8' && code < 128) || encoding === 'latin1') {
										// Fast path: If `val` fits into a single byte, use that numeric value.
										val = code;
									}
								}
							} else if (typeof val === 'number') {
								val = val & 255;
							}

							// Invalid ranges are not set to a default, so can range check early.
							if (start < 0 || this.length < start || this.length < end) {
								throw new RangeError('Out of range index');
							}

							if (end <= start) {
								return this;
							}

							start = start >>> 0;
							end = end === undefined ? this.length : end >>> 0;

							if (!val) val = 0;

							var i;
							if (typeof val === 'number') {
								for (i = start; i < end; ++i) {
									this[i] = val;
								}
							} else {
								var bytes = Buffer.isBuffer(val) ? val : Buffer.from(val, encoding);
								var len = bytes.length;
								if (len === 0) {
									throw new TypeError('The value "' + val + '" is invalid for argument "value"');
								}
								for (i = 0; i < end - start; ++i) {
									this[i + start] = bytes[i % len];
								}
							}

							return this;
						};

						// HELPER FUNCTIONS
						// ================

						var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;

						function base64clean(str) {
							// Node takes equal signs as end of the Base64 encoding
							str = str.split('=')[0];
							// Node strips out invalid characters like \n and \t from the string, base64-js does not
							str = str.trim().replace(INVALID_BASE64_RE, '');
							// Node converts strings with length < 2 to ''
							if (str.length < 2) return '';
							// Node allows for non-padded base64 strings (missing trailing ===), base64-js does not
							while (str.length % 4 !== 0) {
								str = str + '=';
							}
							return str;
						}

						function toHex(n) {
							if (n < 16) return '0' + n.toString(16);
							return n.toString(16);
						}

						function utf8ToBytes(string, units) {
							units = units || Infinity;
							var codePoint;
							var length = string.length;
							var leadSurrogate = null;
							var bytes = [];

							for (var i = 0; i < length; ++i) {
								codePoint = string.charCodeAt(i);

								// is surrogate component
								if (codePoint > 0xd7ff && codePoint < 0xe000) {
									// last char was a lead
									if (!leadSurrogate) {
										// no lead yet
										if (codePoint > 0xdbff) {
											// unexpected trail
											if ((units -= 3) > -1) bytes.push(0xef, 0xbf, 0xbd);
											continue;
										} else if (i + 1 === length) {
											// unpaired lead
											if ((units -= 3) > -1) bytes.push(0xef, 0xbf, 0xbd);
											continue;
										}

										// valid lead
										leadSurrogate = codePoint;

										continue;
									}

									// 2 leads in a row
									if (codePoint < 0xdc00) {
										if ((units -= 3) > -1) bytes.push(0xef, 0xbf, 0xbd);
										leadSurrogate = codePoint;
										continue;
									}

									// valid surrogate pair
									codePoint = (((leadSurrogate - 0xd800) << 10) | (codePoint - 0xdc00)) + 0x10000;
								} else if (leadSurrogate) {
									// valid bmp char, but last char was a lead
									if ((units -= 3) > -1) bytes.push(0xef, 0xbf, 0xbd);
								}

								leadSurrogate = null;

								// encode utf8
								if (codePoint < 0x80) {
									if ((units -= 1) < 0) break;
									bytes.push(codePoint);
								} else if (codePoint < 0x800) {
									if ((units -= 2) < 0) break;
									bytes.push((codePoint >> 0x6) | 0xc0, (codePoint & 0x3f) | 0x80);
								} else if (codePoint < 0x10000) {
									if ((units -= 3) < 0) break;
									bytes.push(
										(codePoint >> 0xc) | 0xe0,
										((codePoint >> 0x6) & 0x3f) | 0x80,
										(codePoint & 0x3f) | 0x80,
									);
								} else if (codePoint < 0x110000) {
									if ((units -= 4) < 0) break;
									bytes.push(
										(codePoint >> 0x12) | 0xf0,
										((codePoint >> 0xc) & 0x3f) | 0x80,
										((codePoint >> 0x6) & 0x3f) | 0x80,
										(codePoint & 0x3f) | 0x80,
									);
								} else {
									throw new Error('Invalid code point');
								}
							}

							return bytes;
						}

						function asciiToBytes(str) {
							var byteArray = [];
							for (var i = 0; i < str.length; ++i) {
								// Node's code seems to be doing this and not & 0x7F..
								byteArray.push(str.charCodeAt(i) & 0xff);
							}
							return byteArray;
						}

						function utf16leToBytes(str, units) {
							var c, hi, lo;
							var byteArray = [];
							for (var i = 0; i < str.length; ++i) {
								if ((units -= 2) < 0) break;

								c = str.charCodeAt(i);
								hi = c >> 8;
								lo = c % 256;
								byteArray.push(lo);
								byteArray.push(hi);
							}

							return byteArray;
						}

						function base64ToBytes(str) {
							return base64.toByteArray(base64clean(str));
						}

						function blitBuffer(src, dst, offset, length) {
							for (var i = 0; i < length; ++i) {
								if (i + offset >= dst.length || i >= src.length) break;
								dst[i + offset] = src[i];
							}
							return i;
						}

						// ArrayBuffer or Uint8Array objects from other contexts (i.e. iframes) do not pass
						// the `instanceof` check but they should be treated as of that type.
						// See: https://github.com/feross/buffer/issues/166
						function isInstance(obj, type) {
							return (
								obj instanceof type ||
								(obj != null &&
									obj.constructor != null &&
									obj.constructor.name != null &&
									obj.constructor.name === type.name)
							);
						}
						function numberIsNaN(obj) {
							// For IE11 support
							return obj !== obj; // eslint-disable-line no-self-compare
						}
					}.call(this));
				}.call(this, require('buffer').Buffer));
			},
			{ 'base64-js': 1, buffer: 3, ieee754: 4 },
		],
		4: [
			function (require, module, exports) {
				/*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> */
				exports.read = function (buffer, offset, isLE, mLen, nBytes) {
					var e, m;
					var eLen = nBytes * 8 - mLen - 1;
					var eMax = (1 << eLen) - 1;
					var eBias = eMax >> 1;
					var nBits = -7;
					var i = isLE ? nBytes - 1 : 0;
					var d = isLE ? -1 : 1;
					var s = buffer[offset + i];

					i += d;

					e = s & ((1 << -nBits) - 1);
					s >>= -nBits;
					nBits += eLen;
					for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {}

					m = e & ((1 << -nBits) - 1);
					e >>= -nBits;
					nBits += mLen;
					for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {}

					if (e === 0) {
						e = 1 - eBias;
					} else if (e === eMax) {
						return m ? NaN : (s ? -1 : 1) * Infinity;
					} else {
						m = m + Math.pow(2, mLen);
						e = e - eBias;
					}
					return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
				};

				exports.write = function (buffer, value, offset, isLE, mLen, nBytes) {
					var e, m, c;
					var eLen = nBytes * 8 - mLen - 1;
					var eMax = (1 << eLen) - 1;
					var eBias = eMax >> 1;
					var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
					var i = isLE ? 0 : nBytes - 1;
					var d = isLE ? 1 : -1;
					var s = value < 0 || (value === 0 && 1 / value < 0) ? 1 : 0;

					value = Math.abs(value);

					if (isNaN(value) || value === Infinity) {
						m = isNaN(value) ? 1 : 0;
						e = eMax;
					} else {
						e = Math.floor(Math.log(value) / Math.LN2);
						if (value * (c = Math.pow(2, -e)) < 1) {
							e--;
							c *= 2;
						}
						if (e + eBias >= 1) {
							value += rt / c;
						} else {
							value += rt * Math.pow(2, 1 - eBias);
						}
						if (value * c >= 2) {
							e++;
							c /= 2;
						}

						if (e + eBias >= eMax) {
							m = 0;
							e = eMax;
						} else if (e + eBias >= 1) {
							m = (value * c - 1) * Math.pow(2, mLen);
							e = e + eBias;
						} else {
							m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
							e = 0;
						}
					}

					for (; mLen >= 8; buffer[offset + i] = m & 0xff, i += d, m /= 256, mLen -= 8) {}

					e = (e << mLen) | m;
					eLen += mLen;
					for (; eLen > 0; buffer[offset + i] = e & 0xff, i += d, e /= 256, eLen -= 8) {}

					buffer[offset + i - d] |= s * 128;
				};
			},
			{},
		],
		5: [
			function (require, module, exports) {
				(function (process) {
					(function () {
						// 'path' module extracted from Node.js v8.11.1 (only the posix part)
						// transplited with Babel

						// Copyright Joyent, Inc. and other Node contributors.
						//
						// Permission is hereby granted, free of charge, to any person obtaining a
						// copy of this software and associated documentation files (the
						// "Software"), to deal in the Software without restriction, including
						// without limitation the rights to use, copy, modify, merge, publish,
						// distribute, sublicense, and/or sell copies of the Software, and to permit
						// persons to whom the Software is furnished to do so, subject to the
						// following conditions:
						//
						// The above copyright notice and this permission notice shall be included
						// in all copies or substantial portions of the Software.
						//
						// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
						// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
						// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
						// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
						// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
						// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
						// USE OR OTHER DEALINGS IN THE SOFTWARE.

						'use strict';

						function assertPath(path) {
							if (typeof path !== 'string') {
								throw new TypeError('Path must be a string. Received ' + JSON.stringify(path));
							}
						}

						// Resolves . and .. elements in a path with directory names
						function normalizeStringPosix(path, allowAboveRoot) {
							var res = '';
							var lastSegmentLength = 0;
							var lastSlash = -1;
							var dots = 0;
							var code;
							for (var i = 0; i <= path.length; ++i) {
								if (i < path.length) code = path.charCodeAt(i);
								else if (code === 47 /*/*/) break;
								else code = 47 /*/*/;
								if (code === 47 /*/*/) {
									if (lastSlash === i - 1 || dots === 1) {
										// NOOP
									} else if (lastSlash !== i - 1 && dots === 2) {
										if (
											res.length < 2 ||
											lastSegmentLength !== 2 ||
											res.charCodeAt(res.length - 1) !== 46 /*.*/ ||
											res.charCodeAt(res.length - 2) !== 46 /*.*/
										) {
											if (res.length > 2) {
												var lastSlashIndex = res.lastIndexOf('/');
												if (lastSlashIndex !== res.length - 1) {
													if (lastSlashIndex === -1) {
														res = '';
														lastSegmentLength = 0;
													} else {
														res = res.slice(0, lastSlashIndex);
														lastSegmentLength = res.length - 1 - res.lastIndexOf('/');
													}
													lastSlash = i;
													dots = 0;
													continue;
												}
											} else if (res.length === 2 || res.length === 1) {
												res = '';
												lastSegmentLength = 0;
												lastSlash = i;
												dots = 0;
												continue;
											}
										}
										if (allowAboveRoot) {
											if (res.length > 0) res += '/..';
											else res = '..';
											lastSegmentLength = 2;
										}
									} else {
										if (res.length > 0) res += '/' + path.slice(lastSlash + 1, i);
										else res = path.slice(lastSlash + 1, i);
										lastSegmentLength = i - lastSlash - 1;
									}
									lastSlash = i;
									dots = 0;
								} else if (code === 46 /*.*/ && dots !== -1) {
									++dots;
								} else {
									dots = -1;
								}
							}
							return res;
						}

						function _format(sep, pathObject) {
							var dir = pathObject.dir || pathObject.root;
							var base = pathObject.base || (pathObject.name || '') + (pathObject.ext || '');
							if (!dir) {
								return base;
							}
							if (dir === pathObject.root) {
								return dir + base;
							}
							return dir + sep + base;
						}

						var posix = {
							// path.resolve([from ...], to)
							resolve: function resolve() {
								var resolvedPath = '';
								var resolvedAbsolute = false;
								var cwd;

								for (var i = arguments.length - 1; i >= -1 && !resolvedAbsolute; i--) {
									var path;
									if (i >= 0) path = arguments[i];
									else {
										if (cwd === undefined) cwd = process.cwd();
										path = cwd;
									}

									assertPath(path);

									// Skip empty entries
									if (path.length === 0) {
										continue;
									}

									resolvedPath = path + '/' + resolvedPath;
									resolvedAbsolute = path.charCodeAt(0) === 47 /*/*/;
								}

								// At this point the path should be resolved to a full absolute path, but
								// handle relative paths to be safe (might happen when process.cwd() fails)

								// Normalize the path
								resolvedPath = normalizeStringPosix(resolvedPath, !resolvedAbsolute);

								if (resolvedAbsolute) {
									if (resolvedPath.length > 0) return '/' + resolvedPath;
									else return '/';
								} else if (resolvedPath.length > 0) {
									return resolvedPath;
								} else {
									return '.';
								}
							},

							normalize: function normalize(path) {
								assertPath(path);

								if (path.length === 0) return '.';

								var isAbsolute = path.charCodeAt(0) === 47; /*/*/
								var trailingSeparator = path.charCodeAt(path.length - 1) === 47; /*/*/

								// Normalize the path
								path = normalizeStringPosix(path, !isAbsolute);

								if (path.length === 0 && !isAbsolute) path = '.';
								if (path.length > 0 && trailingSeparator) path += '/';

								if (isAbsolute) return '/' + path;
								return path;
							},

							isAbsolute: function isAbsolute(path) {
								assertPath(path);
								return path.length > 0 && path.charCodeAt(0) === 47 /*/*/;
							},

							join: function join() {
								if (arguments.length === 0) return '.';
								var joined;
								for (var i = 0; i < arguments.length; ++i) {
									var arg = arguments[i];
									assertPath(arg);
									if (arg.length > 0) {
										if (joined === undefined) joined = arg;
										else joined += '/' + arg;
									}
								}
								if (joined === undefined) return '.';
								return posix.normalize(joined);
							},

							relative: function relative(from, to) {
								assertPath(from);
								assertPath(to);

								if (from === to) return '';

								from = posix.resolve(from);
								to = posix.resolve(to);

								if (from === to) return '';

								// Trim any leading backslashes
								var fromStart = 1;
								for (; fromStart < from.length; ++fromStart) {
									if (from.charCodeAt(fromStart) !== 47 /*/*/) break;
								}
								var fromEnd = from.length;
								var fromLen = fromEnd - fromStart;

								// Trim any leading backslashes
								var toStart = 1;
								for (; toStart < to.length; ++toStart) {
									if (to.charCodeAt(toStart) !== 47 /*/*/) break;
								}
								var toEnd = to.length;
								var toLen = toEnd - toStart;

								// Compare paths to find the longest common path from root
								var length = fromLen < toLen ? fromLen : toLen;
								var lastCommonSep = -1;
								var i = 0;
								for (; i <= length; ++i) {
									if (i === length) {
										if (toLen > length) {
											if (to.charCodeAt(toStart + i) === 47 /*/*/) {
												// We get here if `from` is the exact base path for `to`.
												// For example: from='/foo/bar'; to='/foo/bar/baz'
												return to.slice(toStart + i + 1);
											} else if (i === 0) {
												// We get here if `from` is the root
												// For example: from='/'; to='/foo'
												return to.slice(toStart + i);
											}
										} else if (fromLen > length) {
											if (from.charCodeAt(fromStart + i) === 47 /*/*/) {
												// We get here if `to` is the exact base path for `from`.
												// For example: from='/foo/bar/baz'; to='/foo/bar'
												lastCommonSep = i;
											} else if (i === 0) {
												// We get here if `to` is the root.
												// For example: from='/foo'; to='/'
												lastCommonSep = 0;
											}
										}
										break;
									}
									var fromCode = from.charCodeAt(fromStart + i);
									var toCode = to.charCodeAt(toStart + i);
									if (fromCode !== toCode) break;
									else if (fromCode === 47 /*/*/) lastCommonSep = i;
								}

								var out = '';
								// Generate the relative path based on the path difference between `to`
								// and `from`
								for (i = fromStart + lastCommonSep + 1; i <= fromEnd; ++i) {
									if (i === fromEnd || from.charCodeAt(i) === 47 /*/*/) {
										if (out.length === 0) out += '..';
										else out += '/..';
									}
								}

								// Lastly, append the rest of the destination (`to`) path that comes after
								// the common path parts
								if (out.length > 0) return out + to.slice(toStart + lastCommonSep);
								else {
									toStart += lastCommonSep;
									if (to.charCodeAt(toStart) === 47 /*/*/) ++toStart;
									return to.slice(toStart);
								}
							},

							_makeLong: function _makeLong(path) {
								return path;
							},

							dirname: function dirname(path) {
								assertPath(path);
								if (path.length === 0) return '.';
								var code = path.charCodeAt(0);
								var hasRoot = code === 47; /*/*/
								var end = -1;
								var matchedSlash = true;
								for (var i = path.length - 1; i >= 1; --i) {
									code = path.charCodeAt(i);
									if (code === 47 /*/*/) {
										if (!matchedSlash) {
											end = i;
											break;
										}
									} else {
										// We saw the first non-path separator
										matchedSlash = false;
									}
								}

								if (end === -1) return hasRoot ? '/' : '.';
								if (hasRoot && end === 1) return '//';
								return path.slice(0, end);
							},

							basename: function basename(path, ext) {
								if (ext !== undefined && typeof ext !== 'string')
									throw new TypeError('"ext" argument must be a string');
								assertPath(path);

								var start = 0;
								var end = -1;
								var matchedSlash = true;
								var i;

								if (ext !== undefined && ext.length > 0 && ext.length <= path.length) {
									if (ext.length === path.length && ext === path) return '';
									var extIdx = ext.length - 1;
									var firstNonSlashEnd = -1;
									for (i = path.length - 1; i >= 0; --i) {
										var code = path.charCodeAt(i);
										if (code === 47 /*/*/) {
											// If we reached a path separator that was not part of a set of path
											// separators at the end of the string, stop now
											if (!matchedSlash) {
												start = i + 1;
												break;
											}
										} else {
											if (firstNonSlashEnd === -1) {
												// We saw the first non-path separator, remember this index in case
												// we need it if the extension ends up not matching
												matchedSlash = false;
												firstNonSlashEnd = i + 1;
											}
											if (extIdx >= 0) {
												// Try to match the explicit extension
												if (code === ext.charCodeAt(extIdx)) {
													if (--extIdx === -1) {
														// We matched the extension, so mark this as the end of our path
														// component
														end = i;
													}
												} else {
													// Extension does not match, so our result is the entire path
													// component
													extIdx = -1;
													end = firstNonSlashEnd;
												}
											}
										}
									}

									if (start === end) end = firstNonSlashEnd;
									else if (end === -1) end = path.length;
									return path.slice(start, end);
								} else {
									for (i = path.length - 1; i >= 0; --i) {
										if (path.charCodeAt(i) === 47 /*/*/) {
											// If we reached a path separator that was not part of a set of path
											// separators at the end of the string, stop now
											if (!matchedSlash) {
												start = i + 1;
												break;
											}
										} else if (end === -1) {
											// We saw the first non-path separator, mark this as the end of our
											// path component
											matchedSlash = false;
											end = i + 1;
										}
									}

									if (end === -1) return '';
									return path.slice(start, end);
								}
							},

							extname: function extname(path) {
								assertPath(path);
								var startDot = -1;
								var startPart = 0;
								var end = -1;
								var matchedSlash = true;
								// Track the state of characters (if any) we see before our first dot and
								// after any path separator we find
								var preDotState = 0;
								for (var i = path.length - 1; i >= 0; --i) {
									var code = path.charCodeAt(i);
									if (code === 47 /*/*/) {
										// If we reached a path separator that was not part of a set of path
										// separators at the end of the string, stop now
										if (!matchedSlash) {
											startPart = i + 1;
											break;
										}
										continue;
									}
									if (end === -1) {
										// We saw the first non-path separator, mark this as the end of our
										// extension
										matchedSlash = false;
										end = i + 1;
									}
									if (code === 46 /*.*/) {
										// If this is our first dot, mark it as the start of our extension
										if (startDot === -1) startDot = i;
										else if (preDotState !== 1) preDotState = 1;
									} else if (startDot !== -1) {
										// We saw a non-dot and non-path separator before our dot, so we should
										// have a good chance at having a non-empty extension
										preDotState = -1;
									}
								}

								if (
									startDot === -1 ||
									end === -1 ||
									// We saw a non-dot character immediately before the dot
									preDotState === 0 ||
									// The (right-most) trimmed path component is exactly '..'
									(preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)
								) {
									return '';
								}
								return path.slice(startDot, end);
							},

							format: function format(pathObject) {
								if (pathObject === null || typeof pathObject !== 'object') {
									throw new TypeError(
										'The "pathObject" argument must be of type Object. Received type ' +
											typeof pathObject,
									);
								}
								return _format('/', pathObject);
							},

							parse: function parse(path) {
								assertPath(path);

								var ret = { root: '', dir: '', base: '', ext: '', name: '' };
								if (path.length === 0) return ret;
								var code = path.charCodeAt(0);
								var isAbsolute = code === 47; /*/*/
								var start;
								if (isAbsolute) {
									ret.root = '/';
									start = 1;
								} else {
									start = 0;
								}
								var startDot = -1;
								var startPart = 0;
								var end = -1;
								var matchedSlash = true;
								var i = path.length - 1;

								// Track the state of characters (if any) we see before our first dot and
								// after any path separator we find
								var preDotState = 0;

								// Get non-dir info
								for (; i >= start; --i) {
									code = path.charCodeAt(i);
									if (code === 47 /*/*/) {
										// If we reached a path separator that was not part of a set of path
										// separators at the end of the string, stop now
										if (!matchedSlash) {
											startPart = i + 1;
											break;
										}
										continue;
									}
									if (end === -1) {
										// We saw the first non-path separator, mark this as the end of our
										// extension
										matchedSlash = false;
										end = i + 1;
									}
									if (code === 46 /*.*/) {
										// If this is our first dot, mark it as the start of our extension
										if (startDot === -1) startDot = i;
										else if (preDotState !== 1) preDotState = 1;
									} else if (startDot !== -1) {
										// We saw a non-dot and non-path separator before our dot, so we should
										// have a good chance at having a non-empty extension
										preDotState = -1;
									}
								}

								if (
									startDot === -1 ||
									end === -1 ||
									// We saw a non-dot character immediately before the dot
									preDotState === 0 ||
									// The (right-most) trimmed path component is exactly '..'
									(preDotState === 1 && startDot === end - 1 && startDot === startPart + 1)
								) {
									if (end !== -1) {
										if (startPart === 0 && isAbsolute) ret.base = ret.name = path.slice(1, end);
										else ret.base = ret.name = path.slice(startPart, end);
									}
								} else {
									if (startPart === 0 && isAbsolute) {
										ret.name = path.slice(1, startDot);
										ret.base = path.slice(1, end);
									} else {
										ret.name = path.slice(startPart, startDot);
										ret.base = path.slice(startPart, end);
									}
									ret.ext = path.slice(startDot, end);
								}

								if (startPart > 0) ret.dir = path.slice(0, startPart - 1);
								else if (isAbsolute) ret.dir = '/';

								return ret;
							},

							sep: '/',
							delimiter: ':',
							win32: null,
							posix: null,
						};

						posix.posix = posix;

						module.exports = posix;
					}.call(this));
				}.call(this, require('_process')));
			},
			{ _process: 6 },
		],
		6: [
			function (require, module, exports) {
				// shim for using process in browser
				var process = (module.exports = {});

				// cached from whatever global is present so that test runners that stub it
				// don't break things.  But we need to wrap it in a try catch in case it is
				// wrapped in strict mode code which doesn't define any globals.  It's inside a
				// function because try/catches deoptimize in certain engines.

				var cachedSetTimeout;
				var cachedClearTimeout;

				function defaultSetTimout() {
					throw new Error('setTimeout has not been defined');
				}
				function defaultClearTimeout() {
					throw new Error('clearTimeout has not been defined');
				}
				(function () {
					try {
						if (typeof setTimeout === 'function') {
							cachedSetTimeout = setTimeout;
						} else {
							cachedSetTimeout = defaultSetTimout;
						}
					} catch (e) {
						cachedSetTimeout = defaultSetTimout;
					}
					try {
						if (typeof clearTimeout === 'function') {
							cachedClearTimeout = clearTimeout;
						} else {
							cachedClearTimeout = defaultClearTimeout;
						}
					} catch (e) {
						cachedClearTimeout = defaultClearTimeout;
					}
				})();
				function runTimeout(fun) {
					if (cachedSetTimeout === setTimeout) {
						//normal enviroments in sane situations
						return setTimeout(fun, 0);
					}
					// if setTimeout wasn't available but was latter defined
					if ((cachedSetTimeout === defaultSetTimout || !cachedSetTimeout) && setTimeout) {
						cachedSetTimeout = setTimeout;
						return setTimeout(fun, 0);
					}
					try {
						// when when somebody has screwed with setTimeout but no I.E. maddness
						return cachedSetTimeout(fun, 0);
					} catch (e) {
						try {
							// When we are in I.E. but the script has been evaled so I.E. doesn't trust the global object when called normally
							return cachedSetTimeout.call(null, fun, 0);
						} catch (e) {
							// same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error
							return cachedSetTimeout.call(this, fun, 0);
						}
					}
				}
				function runClearTimeout(marker) {
					if (cachedClearTimeout === clearTimeout) {
						//normal enviroments in sane situations
						return clearTimeout(marker);
					}
					// if clearTimeout wasn't available but was latter defined
					if ((cachedClearTimeout === defaultClearTimeout || !cachedClearTimeout) && clearTimeout) {
						cachedClearTimeout = clearTimeout;
						return clearTimeout(marker);
					}
					try {
						// when when somebody has screwed with setTimeout but no I.E. maddness
						return cachedClearTimeout(marker);
					} catch (e) {
						try {
							// When we are in I.E. but the script has been evaled so I.E. doesn't  trust the global object when called normally
							return cachedClearTimeout.call(null, marker);
						} catch (e) {
							// same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error.
							// Some versions of I.E. have different rules for clearTimeout vs setTimeout
							return cachedClearTimeout.call(this, marker);
						}
					}
				}
				var queue = [];
				var draining = false;
				var currentQueue;
				var queueIndex = -1;

				function cleanUpNextTick() {
					if (!draining || !currentQueue) {
						return;
					}
					draining = false;
					if (currentQueue.length) {
						queue = currentQueue.concat(queue);
					} else {
						queueIndex = -1;
					}
					if (queue.length) {
						drainQueue();
					}
				}

				function drainQueue() {
					if (draining) {
						return;
					}
					var timeout = runTimeout(cleanUpNextTick);
					draining = true;

					var len = queue.length;
					while (len) {
						currentQueue = queue;
						queue = [];
						while (++queueIndex < len) {
							if (currentQueue) {
								currentQueue[queueIndex].run();
							}
						}
						queueIndex = -1;
						len = queue.length;
					}
					currentQueue = null;
					draining = false;
					runClearTimeout(timeout);
				}

				process.nextTick = function (fun) {
					var args = new Array(arguments.length - 1);
					if (arguments.length > 1) {
						for (var i = 1; i < arguments.length; i++) {
							args[i - 1] = arguments[i];
						}
					}
					queue.push(new Item(fun, args));
					if (queue.length === 1 && !draining) {
						runTimeout(drainQueue);
					}
				};

				// v8 likes predictible objects
				function Item(fun, array) {
					this.fun = fun;
					this.array = array;
				}
				Item.prototype.run = function () {
					this.fun.apply(null, this.array);
				};
				process.title = 'browser';
				process.browser = true;
				process.env = {};
				process.argv = [];
				process.version = ''; // empty string to avoid regexp issues
				process.versions = {};

				function noop() {}

				process.on = noop;
				process.addListener = noop;
				process.once = noop;
				process.off = noop;
				process.removeListener = noop;
				process.removeAllListeners = noop;
				process.emit = noop;
				process.prependListener = noop;
				process.prependOnceListener = noop;

				process.listeners = function (name) {
					return [];
				};

				process.binding = function (name) {
					throw new Error('process.binding is not supported');
				};

				process.cwd = function () {
					return '/';
				};
				process.chdir = function (dir) {
					throw new Error('process.chdir is not supported');
				};
				process.umask = function () {
					return 0;
				};
			},
			{},
		],
		7: [
			function (require, module, exports) {
				(function (global) {
					(function () {
						/*! https://mths.be/punycode v1.4.1 by @mathias */
						(function (root) {
							/** Detect free variables */
							var freeExports = typeof exports == 'object' && exports && !exports.nodeType && exports;
							var freeModule = typeof module == 'object' && module && !module.nodeType && module;
							var freeGlobal = typeof global == 'object' && global;
							if (
								freeGlobal.global === freeGlobal ||
								freeGlobal.window === freeGlobal ||
								freeGlobal.self === freeGlobal
							) {
								root = freeGlobal;
							}

							/**
							 * The `punycode` object.
							 * @name punycode
							 * @type Object
							 */
							var punycode,
								/** Highest positive signed 32-bit float value */
								maxInt = 2147483647, // aka. 0x7FFFFFFF or 2^31-1
								/** Bootstring parameters */
								base = 36,
								tMin = 1,
								tMax = 26,
								skew = 38,
								damp = 700,
								initialBias = 72,
								initialN = 128, // 0x80
								delimiter = '-', // '\x2D'
								/** Regular expressions */
								regexPunycode = /^xn--/,
								regexNonASCII = /[^\x20-\x7E]/, // unprintable ASCII chars + non-ASCII chars
								regexSeparators = /[\x2E\u3002\uFF0E\uFF61]/g, // RFC 3490 separators
								/** Error messages */
								errors = {
									overflow: 'Overflow: input needs wider integers to process',
									'not-basic': 'Illegal input >= 0x80 (not a basic code point)',
									'invalid-input': 'Invalid input',
								},
								/** Convenience shortcuts */
								baseMinusTMin = base - tMin,
								floor = Math.floor,
								stringFromCharCode = String.fromCharCode,
								/** Temporary variable */
								key;

							/*--------------------------------------------------------------------------*/

							/**
							 * A generic error utility function.
							 * @private
							 * @param {String} type The error type.
							 * @returns {Error} Throws a `RangeError` with the applicable error message.
							 */
							function error(type) {
								throw new RangeError(errors[type]);
							}

							/**
							 * A generic `Array#map` utility function.
							 * @private
							 * @param {Array} array The array to iterate over.
							 * @param {Function} callback The function that gets called for every array
							 * item.
							 * @returns {Array} A new array of values returned by the callback function.
							 */
							function map(array, fn) {
								var length = array.length;
								var result = [];
								while (length--) {
									result[length] = fn(array[length]);
								}
								return result;
							}

							/**
							 * A simple `Array#map`-like wrapper to work with domain name strings or email
							 * addresses.
							 * @private
							 * @param {String} domain The domain name or email address.
							 * @param {Function} callback The function that gets called for every
							 * character.
							 * @returns {Array} A new string of characters returned by the callback
							 * function.
							 */
							function mapDomain(string, fn) {
								var parts = string.split('@');
								var result = '';
								if (parts.length > 1) {
									// In email addresses, only the domain name should be punycoded. Leave
									// the local part (i.e. everything up to `@`) intact.
									result = parts[0] + '@';
									string = parts[1];
								}
								// Avoid `split(regex)` for IE8 compatibility. See #17.
								string = string.replace(regexSeparators, '\x2E');
								var labels = string.split('.');
								var encoded = map(labels, fn).join('.');
								return result + encoded;
							}

							/**
							 * Creates an array containing the numeric code points of each Unicode
							 * character in the string. While JavaScript uses UCS-2 internally,
							 * this function will convert a pair of surrogate halves (each of which
							 * UCS-2 exposes as separate characters) into a single code point,
							 * matching UTF-16.
							 * @see `punycode.ucs2.encode`
							 * @see <https://mathiasbynens.be/notes/javascript-encoding>
							 * @memberOf punycode.ucs2
							 * @name decode
							 * @param {String} string The Unicode input string (UCS-2).
							 * @returns {Array} The new array of code points.
							 */
							function ucs2decode(string) {
								var output = [],
									counter = 0,
									length = string.length,
									value,
									extra;
								while (counter < length) {
									value = string.charCodeAt(counter++);
									if (value >= 0xd800 && value <= 0xdbff && counter < length) {
										// high surrogate, and there is a next character
										extra = string.charCodeAt(counter++);
										if ((extra & 0xfc00) == 0xdc00) {
											// low surrogate
											output.push(((value & 0x3ff) << 10) + (extra & 0x3ff) + 0x10000);
										} else {
											// unmatched surrogate; only append this code unit, in case the next
											// code unit is the high surrogate of a surrogate pair
											output.push(value);
											counter--;
										}
									} else {
										output.push(value);
									}
								}
								return output;
							}

							/**
							 * Creates a string based on an array of numeric code points.
							 * @see `punycode.ucs2.decode`
							 * @memberOf punycode.ucs2
							 * @name encode
							 * @param {Array} codePoints The array of numeric code points.
							 * @returns {String} The new Unicode string (UCS-2).
							 */
							function ucs2encode(array) {
								return map(array, function (value) {
									var output = '';
									if (value > 0xffff) {
										value -= 0x10000;
										output += stringFromCharCode(((value >>> 10) & 0x3ff) | 0xd800);
										value = 0xdc00 | (value & 0x3ff);
									}
									output += stringFromCharCode(value);
									return output;
								}).join('');
							}

							/**
							 * Converts a basic code point into a digit/integer.
							 * @see `digitToBasic()`
							 * @private
							 * @param {Number} codePoint The basic numeric code point value.
							 * @returns {Number} The numeric value of a basic code point (for use in
							 * representing integers) in the range `0` to `base - 1`, or `base` if
							 * the code point does not represent a value.
							 */
							function basicToDigit(codePoint) {
								if (codePoint - 48 < 10) {
									return codePoint - 22;
								}
								if (codePoint - 65 < 26) {
									return codePoint - 65;
								}
								if (codePoint - 97 < 26) {
									return codePoint - 97;
								}
								return base;
							}

							/**
							 * Converts a digit/integer into a basic code point.
							 * @see `basicToDigit()`
							 * @private
							 * @param {Number} digit The numeric value of a basic code point.
							 * @returns {Number} The basic code point whose value (when used for
							 * representing integers) is `digit`, which needs to be in the range
							 * `0` to `base - 1`. If `flag` is non-zero, the uppercase form is
							 * used; else, the lowercase form is used. The behavior is undefined
							 * if `flag` is non-zero and `digit` has no uppercase form.
							 */
							function digitToBasic(digit, flag) {
								//  0..25 map to ASCII a..z or A..Z
								// 26..35 map to ASCII 0..9
								return digit + 22 + 75 * (digit < 26) - ((flag != 0) << 5);
							}

							/**
							 * Bias adaptation function as per section 3.4 of RFC 3492.
							 * https://tools.ietf.org/html/rfc3492#section-3.4
							 * @private
							 */
							function adapt(delta, numPoints, firstTime) {
								var k = 0;
								delta = firstTime ? floor(delta / damp) : delta >> 1;
								delta += floor(delta / numPoints);
								for (; /* no initialization */ delta > (baseMinusTMin * tMax) >> 1; k += base) {
									delta = floor(delta / baseMinusTMin);
								}
								return floor(k + ((baseMinusTMin + 1) * delta) / (delta + skew));
							}

							/**
							 * Converts a Punycode string of ASCII-only symbols to a string of Unicode
							 * symbols.
							 * @memberOf punycode
							 * @param {String} input The Punycode string of ASCII-only symbols.
							 * @returns {String} The resulting string of Unicode symbols.
							 */
							function decode(input) {
								// Don't use UCS-2
								var output = [],
									inputLength = input.length,
									out,
									i = 0,
									n = initialN,
									bias = initialBias,
									basic,
									j,
									index,
									oldi,
									w,
									k,
									digit,
									t,
									/** Cached calculation results */
									baseMinusT;

								// Handle the basic code points: let `basic` be the number of input code
								// points before the last delimiter, or `0` if there is none, then copy
								// the first basic code points to the output.

								basic = input.lastIndexOf(delimiter);
								if (basic < 0) {
									basic = 0;
								}

								for (j = 0; j < basic; ++j) {
									// if it's not a basic code point
									if (input.charCodeAt(j) >= 0x80) {
										error('not-basic');
									}
									output.push(input.charCodeAt(j));
								}

								// Main decoding loop: start just after the last delimiter if any basic code
								// points were copied; start at the beginning otherwise.

								for (
									index = basic > 0 ? basic + 1 : 0;
									index < inputLength /* no final expression */;

								) {
									// `index` is the index of the next character to be consumed.
									// Decode a generalized variable-length integer into `delta`,
									// which gets added to `i`. The overflow checking is easier
									// if we increase `i` as we go, then subtract off its starting
									// value at the end to obtain `delta`.
									for (oldi = i, w = 1, k = base /* no condition */; ; k += base) {
										if (index >= inputLength) {
											error('invalid-input');
										}

										digit = basicToDigit(input.charCodeAt(index++));

										if (digit >= base || digit > floor((maxInt - i) / w)) {
											error('overflow');
										}

										i += digit * w;
										t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;

										if (digit < t) {
											break;
										}

										baseMinusT = base - t;
										if (w > floor(maxInt / baseMinusT)) {
											error('overflow');
										}

										w *= baseMinusT;
									}

									out = output.length + 1;
									bias = adapt(i - oldi, out, oldi == 0);

									// `i` was supposed to wrap around from `out` to `0`,
									// incrementing `n` each time, so we'll fix that now:
									if (floor(i / out) > maxInt - n) {
										error('overflow');
									}

									n += floor(i / out);
									i %= out;

									// Insert `n` at position `i` of the output
									output.splice(i++, 0, n);
								}

								return ucs2encode(output);
							}

							/**
							 * Converts a string of Unicode symbols (e.g. a domain name label) to a
							 * Punycode string of ASCII-only symbols.
							 * @memberOf punycode
							 * @param {String} input The string of Unicode symbols.
							 * @returns {String} The resulting Punycode string of ASCII-only symbols.
							 */
							function encode(input) {
								var n,
									delta,
									handledCPCount,
									basicLength,
									bias,
									j,
									m,
									q,
									k,
									t,
									currentValue,
									output = [],
									/** `inputLength` will hold the number of code points in `input`. */
									inputLength,
									/** Cached calculation results */
									handledCPCountPlusOne,
									baseMinusT,
									qMinusT;

								// Convert the input in UCS-2 to Unicode
								input = ucs2decode(input);

								// Cache the length
								inputLength = input.length;

								// Initialize the state
								n = initialN;
								delta = 0;
								bias = initialBias;

								// Handle the basic code points
								for (j = 0; j < inputLength; ++j) {
									currentValue = input[j];
									if (currentValue < 0x80) {
										output.push(stringFromCharCode(currentValue));
									}
								}

								handledCPCount = basicLength = output.length;

								// `handledCPCount` is the number of code points that have been handled;
								// `basicLength` is the number of basic code points.

								// Finish the basic string - if it is not empty - with a delimiter
								if (basicLength) {
									output.push(delimiter);
								}

								// Main encoding loop:
								while (handledCPCount < inputLength) {
									// All non-basic code points < n have been handled already. Find the next
									// larger one:
									for (m = maxInt, j = 0; j < inputLength; ++j) {
										currentValue = input[j];
										if (currentValue >= n && currentValue < m) {
											m = currentValue;
										}
									}

									// Increase `delta` enough to advance the decoder's <n,i> state to <m,0>,
									// but guard against overflow
									handledCPCountPlusOne = handledCPCount + 1;
									if (m - n > floor((maxInt - delta) / handledCPCountPlusOne)) {
										error('overflow');
									}

									delta += (m - n) * handledCPCountPlusOne;
									n = m;

									for (j = 0; j < inputLength; ++j) {
										currentValue = input[j];

										if (currentValue < n && ++delta > maxInt) {
											error('overflow');
										}

										if (currentValue == n) {
											// Represent delta as a generalized variable-length integer
											for (q = delta, k = base /* no condition */; ; k += base) {
												t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
												if (q < t) {
													break;
												}
												qMinusT = q - t;
												baseMinusT = base - t;
												output.push(
													stringFromCharCode(digitToBasic(t + (qMinusT % baseMinusT), 0)),
												);
												q = floor(qMinusT / baseMinusT);
											}

											output.push(stringFromCharCode(digitToBasic(q, 0)));
											bias = adapt(delta, handledCPCountPlusOne, handledCPCount == basicLength);
											delta = 0;
											++handledCPCount;
										}
									}

									++delta;
									++n;
								}
								return output.join('');
							}

							/**
							 * Converts a Punycode string representing a domain name or an email address
							 * to Unicode. Only the Punycoded parts of the input will be converted, i.e.
							 * it doesn't matter if you call it on a string that has already been
							 * converted to Unicode.
							 * @memberOf punycode
							 * @param {String} input The Punycoded domain name or email address to
							 * convert to Unicode.
							 * @returns {String} The Unicode representation of the given Punycode
							 * string.
							 */
							function toUnicode(input) {
								return mapDomain(input, function (string) {
									return regexPunycode.test(string) ? decode(string.slice(4).toLowerCase()) : string;
								});
							}

							/**
							 * Converts a Unicode string representing a domain name or an email address to
							 * Punycode. Only the non-ASCII parts of the domain name will be converted,
							 * i.e. it doesn't matter if you call it with a domain that's already in
							 * ASCII.
							 * @memberOf punycode
							 * @param {String} input The domain name or email address to convert, as a
							 * Unicode string.
							 * @returns {String} The Punycode representation of the given domain name or
							 * email address.
							 */
							function toASCII(input) {
								return mapDomain(input, function (string) {
									return regexNonASCII.test(string) ? 'xn--' + encode(string) : string;
								});
							}

							/*--------------------------------------------------------------------------*/

							/** Define the public API */
							punycode = {
								/**
								 * A string representing the current Punycode.js version number.
								 * @memberOf punycode
								 * @type String
								 */
								version: '1.4.1',
								/**
								 * An object of methods to convert from JavaScript's internal character
								 * representation (UCS-2) to Unicode code points, and back.
								 * @see <https://mathiasbynens.be/notes/javascript-encoding>
								 * @memberOf punycode
								 * @type Object
								 */
								ucs2: {
									decode: ucs2decode,
									encode: ucs2encode,
								},
								decode: decode,
								encode: encode,
								toASCII: toASCII,
								toUnicode: toUnicode,
							};

							/** Expose `punycode` */
							// Some AMD build optimizers, like r.js, check for specific condition patterns
							// like the following:
							if (typeof define == 'function' && typeof define.amd == 'object' && define.amd) {
								define('punycode', function () {
									return punycode;
								});
							} else if (freeExports && freeModule) {
								if (module.exports == freeExports) {
									// in Node.js, io.js, or RingoJS v0.8.0+
									freeModule.exports = punycode;
								} else {
									// in Narwhal or RingoJS v0.7.0-
									for (key in punycode) {
										punycode.hasOwnProperty(key) && (freeExports[key] = punycode[key]);
									}
								}
							} else {
								// in Rhino or a web browser
								root.punycode = punycode;
							}
						})(this);
					}.call(this));
				}.call(
					this,
					typeof global !== 'undefined'
						? global
						: typeof self !== 'undefined'
						? self
						: typeof window !== 'undefined'
						? window
						: {},
				));
			},
			{},
		],
		8: [
			function (require, module, exports) {
				// Copyright Joyent, Inc. and other Node contributors.
				//
				// Permission is hereby granted, free of charge, to any person obtaining a
				// copy of this software and associated documentation files (the
				// "Software"), to deal in the Software without restriction, including
				// without limitation the rights to use, copy, modify, merge, publish,
				// distribute, sublicense, and/or sell copies of the Software, and to permit
				// persons to whom the Software is furnished to do so, subject to the
				// following conditions:
				//
				// The above copyright notice and this permission notice shall be included
				// in all copies or substantial portions of the Software.
				//
				// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
				// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
				// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
				// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
				// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
				// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
				// USE OR OTHER DEALINGS IN THE SOFTWARE.

				'use strict';

				// If obj.hasOwnProperty has been overridden, then calling
				// obj.hasOwnProperty(prop) will break.
				// See: https://github.com/joyent/node/issues/1707
				function hasOwnProperty(obj, prop) {
					return Object.prototype.hasOwnProperty.call(obj, prop);
				}

				module.exports = function (qs, sep, eq, options) {
					sep = sep || '&';
					eq = eq || '=';
					var obj = {};

					if (typeof qs !== 'string' || qs.length === 0) {
						return obj;
					}

					var regexp = /\+/g;
					qs = qs.split(sep);

					var maxKeys = 1000;
					if (options && typeof options.maxKeys === 'number') {
						maxKeys = options.maxKeys;
					}

					var len = qs.length;
					// maxKeys <= 0 means that we should not limit keys count
					if (maxKeys > 0 && len > maxKeys) {
						len = maxKeys;
					}

					for (var i = 0; i < len; ++i) {
						var x = qs[i].replace(regexp, '%20'),
							idx = x.indexOf(eq),
							kstr,
							vstr,
							k,
							v;

						if (idx >= 0) {
							kstr = x.substr(0, idx);
							vstr = x.substr(idx + 1);
						} else {
							kstr = x;
							vstr = '';
						}

						k = decodeURIComponent(kstr);
						v = decodeURIComponent(vstr);

						if (!hasOwnProperty(obj, k)) {
							obj[k] = v;
						} else if (isArray(obj[k])) {
							obj[k].push(v);
						} else {
							obj[k] = [obj[k], v];
						}
					}

					return obj;
				};

				var isArray =
					Array.isArray ||
					function (xs) {
						return Object.prototype.toString.call(xs) === '[object Array]';
					};
			},
			{},
		],
		9: [
			function (require, module, exports) {
				// Copyright Joyent, Inc. and other Node contributors.
				//
				// Permission is hereby granted, free of charge, to any person obtaining a
				// copy of this software and associated documentation files (the
				// "Software"), to deal in the Software without restriction, including
				// without limitation the rights to use, copy, modify, merge, publish,
				// distribute, sublicense, and/or sell copies of the Software, and to permit
				// persons to whom the Software is furnished to do so, subject to the
				// following conditions:
				//
				// The above copyright notice and this permission notice shall be included
				// in all copies or substantial portions of the Software.
				//
				// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
				// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
				// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
				// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
				// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
				// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
				// USE OR OTHER DEALINGS IN THE SOFTWARE.

				'use strict';

				var stringifyPrimitive = function (v) {
					switch (typeof v) {
						case 'string':
							return v;

						case 'boolean':
							return v ? 'true' : 'false';

						case 'number':
							return isFinite(v) ? v : '';

						default:
							return '';
					}
				};

				module.exports = function (obj, sep, eq, name) {
					sep = sep || '&';
					eq = eq || '=';
					if (obj === null) {
						obj = undefined;
					}

					if (typeof obj === 'object') {
						return map(objectKeys(obj), function (k) {
							var ks = encodeURIComponent(stringifyPrimitive(k)) + eq;
							if (isArray(obj[k])) {
								return map(obj[k], function (v) {
									return ks + encodeURIComponent(stringifyPrimitive(v));
								}).join(sep);
							} else {
								return ks + encodeURIComponent(stringifyPrimitive(obj[k]));
							}
						}).join(sep);
					}

					if (!name) return '';
					return (
						encodeURIComponent(stringifyPrimitive(name)) + eq + encodeURIComponent(stringifyPrimitive(obj))
					);
				};

				var isArray =
					Array.isArray ||
					function (xs) {
						return Object.prototype.toString.call(xs) === '[object Array]';
					};

				function map(xs, f) {
					if (xs.map) return xs.map(f);
					var res = [];
					for (var i = 0; i < xs.length; i++) {
						res.push(f(xs[i], i));
					}
					return res;
				}

				var objectKeys =
					Object.keys ||
					function (obj) {
						var res = [];
						for (var key in obj) {
							if (Object.prototype.hasOwnProperty.call(obj, key)) res.push(key);
						}
						return res;
					};
			},
			{},
		],
		10: [
			function (require, module, exports) {
				'use strict';

				exports.decode = exports.parse = require('./decode');
				exports.encode = exports.stringify = require('./encode');
			},
			{ './decode': 8, './encode': 9 },
		],
		11: [
			function (require, module, exports) {
				// Copyright Joyent, Inc. and other Node contributors.
				//
				// Permission is hereby granted, free of charge, to any person obtaining a
				// copy of this software and associated documentation files (the
				// "Software"), to deal in the Software without restriction, including
				// without limitation the rights to use, copy, modify, merge, publish,
				// distribute, sublicense, and/or sell copies of the Software, and to permit
				// persons to whom the Software is furnished to do so, subject to the
				// following conditions:
				//
				// The above copyright notice and this permission notice shall be included
				// in all copies or substantial portions of the Software.
				//
				// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
				// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
				// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
				// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
				// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
				// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
				// USE OR OTHER DEALINGS IN THE SOFTWARE.

				'use strict';

				var punycode = require('punycode');
				var util = require('./util');

				exports.parse = urlParse;
				exports.resolve = urlResolve;
				exports.resolveObject = urlResolveObject;
				exports.format = urlFormat;

				exports.Url = Url;

				function Url() {
					this.protocol = null;
					this.slashes = null;
					this.auth = null;
					this.host = null;
					this.port = null;
					this.hostname = null;
					this.hash = null;
					this.search = null;
					this.query = null;
					this.pathname = null;
					this.path = null;
					this.href = null;
				}

				// Reference: RFC 3986, RFC 1808, RFC 2396

				// define these here so at least they only have to be
				// compiled once on the first module load.
				var protocolPattern = /^([a-z0-9.+-]+:)/i,
					portPattern = /:[0-9]*$/,
					// Special case for a simple path URL
					simplePathPattern = /^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/,
					// RFC 2396: characters reserved for delimiting URLs.
					// We actually just auto-escape these.
					delims = ['<', '>', '"', '`', ' ', '\r', '\n', '\t'],
					// RFC 2396: characters not allowed for various reasons.
					unwise = ['{', '}', '|', '\\', '^', '`'].concat(delims),
					// Allowed by RFCs, but cause of XSS attacks.  Always escape these.
					autoEscape = ["'"].concat(unwise),
					// Characters that are never ever allowed in a hostname.
					// Note that any invalid chars are also handled, but these
					// are the ones that are *expected* to be seen, so we fast-path
					// them.
					nonHostChars = ['%', '/', '?', ';', '#'].concat(autoEscape),
					hostEndingChars = ['/', '?', '#'],
					hostnameMaxLen = 255,
					hostnamePartPattern = /^[+a-z0-9A-Z_-]{0,63}$/,
					hostnamePartStart = /^([+a-z0-9A-Z_-]{0,63})(.*)$/,
					// protocols that can allow "unsafe" and "unwise" chars.
					unsafeProtocol = {
						javascript: true,
						'javascript:': true,
					},
					// protocols that never have a hostname.
					hostlessProtocol = {
						javascript: true,
						'javascript:': true,
					},
					// protocols that always contain a // bit.
					slashedProtocol = {
						http: true,
						https: true,
						ftp: true,
						gopher: true,
						file: true,
						'http:': true,
						'https:': true,
						'ftp:': true,
						'gopher:': true,
						'file:': true,
					},
					querystring = require('querystring');

				function urlParse(url, parseQueryString, slashesDenoteHost) {
					if (url && util.isObject(url) && url instanceof Url) return url;

					var u = new Url();
					u.parse(url, parseQueryString, slashesDenoteHost);
					return u;
				}

				Url.prototype.parse = function (url, parseQueryString, slashesDenoteHost) {
					if (!util.isString(url)) {
						throw new TypeError("Parameter 'url' must be a string, not " + typeof url);
					}

					// Copy chrome, IE, opera backslash-handling behavior.
					// Back slashes before the query string get converted to forward slashes
					// See: https://code.google.com/p/chromium/issues/detail?id=25916
					var queryIndex = url.indexOf('?'),
						splitter = queryIndex !== -1 && queryIndex < url.indexOf('#') ? '?' : '#',
						uSplit = url.split(splitter),
						slashRegex = /\\/g;
					uSplit[0] = uSplit[0].replace(slashRegex, '/');
					url = uSplit.join(splitter);

					var rest = url;

					// trim before proceeding.
					// This is to support parse stuff like "  http://foo.com  \n"
					rest = rest.trim();

					if (!slashesDenoteHost && url.split('#').length === 1) {
						// Try fast path regexp
						var simplePath = simplePathPattern.exec(rest);
						if (simplePath) {
							this.path = rest;
							this.href = rest;
							this.pathname = simplePath[1];
							if (simplePath[2]) {
								this.search = simplePath[2];
								if (parseQueryString) {
									this.query = querystring.parse(this.search.substr(1));
								} else {
									this.query = this.search.substr(1);
								}
							} else if (parseQueryString) {
								this.search = '';
								this.query = {};
							}
							return this;
						}
					}

					var proto = protocolPattern.exec(rest);
					if (proto) {
						proto = proto[0];
						var lowerProto = proto.toLowerCase();
						this.protocol = lowerProto;
						rest = rest.substr(proto.length);
					}

					// figure out if it's got a host
					// user@server is *always* interpreted as a hostname, and url
					// resolution will treat //foo/bar as host=foo,path=bar because that's
					// how the browser resolves relative URLs.
					if (slashesDenoteHost || proto || rest.match(/^\/\/[^@\/]+@[^@\/]+/)) {
						var slashes = rest.substr(0, 2) === '//';
						if (slashes && !(proto && hostlessProtocol[proto])) {
							rest = rest.substr(2);
							this.slashes = true;
						}
					}

					if (!hostlessProtocol[proto] && (slashes || (proto && !slashedProtocol[proto]))) {
						// there's a hostname.
						// the first instance of /, ?, ;, or # ends the host.
						//
						// If there is an @ in the hostname, then non-host chars *are* allowed
						// to the left of the last @ sign, unless some host-ending character
						// comes *before* the @-sign.
						// URLs are obnoxious.
						//
						// ex:
						// http://a@b@c/ => user:a@b host:c
						// http://a@b?@c => user:a host:c path:/?@c

						// v0.12 TODO(isaacs): This is not quite how Chrome does things.
						// Review our test case against browsers more comprehensively.

						// find the first instance of any hostEndingChars
						var hostEnd = -1;
						for (var i = 0; i < hostEndingChars.length; i++) {
							var hec = rest.indexOf(hostEndingChars[i]);
							if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) hostEnd = hec;
						}

						// at this point, either we have an explicit point where the
						// auth portion cannot go past, or the last @ char is the decider.
						var auth, atSign;
						if (hostEnd === -1) {
							// atSign can be anywhere.
							atSign = rest.lastIndexOf('@');
						} else {
							// atSign must be in auth portion.
							// http://a@b/c@d => host:b auth:a path:/c@d
							atSign = rest.lastIndexOf('@', hostEnd);
						}

						// Now we have a portion which is definitely the auth.
						// Pull that off.
						if (atSign !== -1) {
							auth = rest.slice(0, atSign);
							rest = rest.slice(atSign + 1);
							this.auth = decodeURIComponent(auth);
						}

						// the host is the remaining to the left of the first non-host char
						hostEnd = -1;
						for (var i = 0; i < nonHostChars.length; i++) {
							var hec = rest.indexOf(nonHostChars[i]);
							if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) hostEnd = hec;
						}
						// if we still have not hit it, then the entire thing is a host.
						if (hostEnd === -1) hostEnd = rest.length;

						this.host = rest.slice(0, hostEnd);
						rest = rest.slice(hostEnd);

						// pull out port.
						this.parseHost();

						// we've indicated that there is a hostname,
						// so even if it's empty, it has to be present.
						this.hostname = this.hostname || '';

						// if hostname begins with [ and ends with ]
						// assume that it's an IPv6 address.
						var ipv6Hostname = this.hostname[0] === '[' && this.hostname[this.hostname.length - 1] === ']';

						// validate a little.
						if (!ipv6Hostname) {
							var hostparts = this.hostname.split(/\./);
							for (var i = 0, l = hostparts.length; i < l; i++) {
								var part = hostparts[i];
								if (!part) continue;
								if (!part.match(hostnamePartPattern)) {
									var newpart = '';
									for (var j = 0, k = part.length; j < k; j++) {
										if (part.charCodeAt(j) > 127) {
											// we replace non-ASCII char with a temporary placeholder
											// we need this to make sure size of hostname is not
											// broken by replacing non-ASCII by nothing
											newpart += 'x';
										} else {
											newpart += part[j];
										}
									}
									// we test again with ASCII char only
									if (!newpart.match(hostnamePartPattern)) {
										var validParts = hostparts.slice(0, i);
										var notHost = hostparts.slice(i + 1);
										var bit = part.match(hostnamePartStart);
										if (bit) {
											validParts.push(bit[1]);
											notHost.unshift(bit[2]);
										}
										if (notHost.length) {
											rest = '/' + notHost.join('.') + rest;
										}
										this.hostname = validParts.join('.');
										break;
									}
								}
							}
						}

						if (this.hostname.length > hostnameMaxLen) {
							this.hostname = '';
						} else {
							// hostnames are always lower case.
							this.hostname = this.hostname.toLowerCase();
						}

						if (!ipv6Hostname) {
							// IDNA Support: Returns a punycoded representation of "domain".
							// It only converts parts of the domain name that
							// have non-ASCII characters, i.e. it doesn't matter if
							// you call it with a domain that already is ASCII-only.
							this.hostname = punycode.toASCII(this.hostname);
						}

						var p = this.port ? ':' + this.port : '';
						var h = this.hostname || '';
						this.host = h + p;
						this.href += this.host;

						// strip [ and ] from the hostname
						// the host field still retains them, though
						if (ipv6Hostname) {
							this.hostname = this.hostname.substr(1, this.hostname.length - 2);
							if (rest[0] !== '/') {
								rest = '/' + rest;
							}
						}
					}

					// now rest is set to the post-host stuff.
					// chop off any delim chars.
					if (!unsafeProtocol[lowerProto]) {
						// First, make 100% sure that any "autoEscape" chars get
						// escaped, even if encodeURIComponent doesn't think they
						// need to be.
						for (var i = 0, l = autoEscape.length; i < l; i++) {
							var ae = autoEscape[i];
							if (rest.indexOf(ae) === -1) continue;
							var esc = encodeURIComponent(ae);
							if (esc === ae) {
								esc = escape(ae);
							}
							rest = rest.split(ae).join(esc);
						}
					}

					// chop off from the tail first.
					var hash = rest.indexOf('#');
					if (hash !== -1) {
						// got a fragment string.
						this.hash = rest.substr(hash);
						rest = rest.slice(0, hash);
					}
					var qm = rest.indexOf('?');
					if (qm !== -1) {
						this.search = rest.substr(qm);
						this.query = rest.substr(qm + 1);
						if (parseQueryString) {
							this.query = querystring.parse(this.query);
						}
						rest = rest.slice(0, qm);
					} else if (parseQueryString) {
						// no query string, but parseQueryString still requested
						this.search = '';
						this.query = {};
					}
					if (rest) this.pathname = rest;
					if (slashedProtocol[lowerProto] && this.hostname && !this.pathname) {
						this.pathname = '/';
					}

					//to support http.request
					if (this.pathname || this.search) {
						var p = this.pathname || '';
						var s = this.search || '';
						this.path = p + s;
					}

					// finally, reconstruct the href based on what has been validated.
					this.href = this.format();
					return this;
				};

				// format a parsed object into a url string
				function urlFormat(obj) {
					// ensure it's an object, and not a string url.
					// If it's an obj, this is a no-op.
					// this way, you can call url_format() on strings
					// to clean up potentially wonky urls.
					if (util.isString(obj)) obj = urlParse(obj);
					if (!(obj instanceof Url)) return Url.prototype.format.call(obj);
					return obj.format();
				}

				Url.prototype.format = function () {
					var auth = this.auth || '';
					if (auth) {
						auth = encodeURIComponent(auth);
						auth = auth.replace(/%3A/i, ':');
						auth += '@';
					}

					var protocol = this.protocol || '',
						pathname = this.pathname || '',
						hash = this.hash || '',
						host = false,
						query = '';

					if (this.host) {
						host = auth + this.host;
					} else if (this.hostname) {
						host = auth + (this.hostname.indexOf(':') === -1 ? this.hostname : '[' + this.hostname + ']');
						if (this.port) {
							host += ':' + this.port;
						}
					}

					if (this.query && util.isObject(this.query) && Object.keys(this.query).length) {
						query = querystring.stringify(this.query);
					}

					var search = this.search || (query && '?' + query) || '';

					if (protocol && protocol.substr(-1) !== ':') protocol += ':';

					// only the slashedProtocols get the //.  Not mailto:, xmpp:, etc.
					// unless they had them to begin with.
					if (this.slashes || ((!protocol || slashedProtocol[protocol]) && host !== false)) {
						host = '//' + (host || '');
						if (pathname && pathname.charAt(0) !== '/') pathname = '/' + pathname;
					} else if (!host) {
						host = '';
					}

					if (hash && hash.charAt(0) !== '#') hash = '#' + hash;
					if (search && search.charAt(0) !== '?') search = '?' + search;

					pathname = pathname.replace(/[?#]/g, function (match) {
						return encodeURIComponent(match);
					});
					search = search.replace('#', '%23');

					return protocol + host + pathname + search + hash;
				};

				function urlResolve(source, relative) {
					return urlParse(source, false, true).resolve(relative);
				}

				Url.prototype.resolve = function (relative) {
					return this.resolveObject(urlParse(relative, false, true)).format();
				};

				function urlResolveObject(source, relative) {
					if (!source) return relative;
					return urlParse(source, false, true).resolveObject(relative);
				}

				Url.prototype.resolveObject = function (relative) {
					if (util.isString(relative)) {
						var rel = new Url();
						rel.parse(relative, false, true);
						relative = rel;
					}

					var result = new Url();
					var tkeys = Object.keys(this);
					for (var tk = 0; tk < tkeys.length; tk++) {
						var tkey = tkeys[tk];
						result[tkey] = this[tkey];
					}

					// hash is always overridden, no matter what.
					// even href="" will remove it.
					result.hash = relative.hash;

					// if the relative url is empty, then there's nothing left to do here.
					if (relative.href === '') {
						result.href = result.format();
						return result;
					}

					// hrefs like //foo/bar always cut to the protocol.
					if (relative.slashes && !relative.protocol) {
						// take everything except the protocol from relative
						var rkeys = Object.keys(relative);
						for (var rk = 0; rk < rkeys.length; rk++) {
							var rkey = rkeys[rk];
							if (rkey !== 'protocol') result[rkey] = relative[rkey];
						}

						//urlParse appends trailing / to urls like http://www.example.com
						if (slashedProtocol[result.protocol] && result.hostname && !result.pathname) {
							result.path = result.pathname = '/';
						}

						result.href = result.format();
						return result;
					}

					if (relative.protocol && relative.protocol !== result.protocol) {
						// if it's a known url protocol, then changing
						// the protocol does weird things
						// first, if it's not file:, then we MUST have a host,
						// and if there was a path
						// to begin with, then we MUST have a path.
						// if it is file:, then the host is dropped,
						// because that's known to be hostless.
						// anything else is assumed to be absolute.
						if (!slashedProtocol[relative.protocol]) {
							var keys = Object.keys(relative);
							for (var v = 0; v < keys.length; v++) {
								var k = keys[v];
								result[k] = relative[k];
							}
							result.href = result.format();
							return result;
						}

						result.protocol = relative.protocol;
						if (!relative.host && !hostlessProtocol[relative.protocol]) {
							var relPath = (relative.pathname || '').split('/');
							while (relPath.length && !(relative.host = relPath.shift()));
							if (!relative.host) relative.host = '';
							if (!relative.hostname) relative.hostname = '';
							if (relPath[0] !== '') relPath.unshift('');
							if (relPath.length < 2) relPath.unshift('');
							result.pathname = relPath.join('/');
						} else {
							result.pathname = relative.pathname;
						}
						result.search = relative.search;
						result.query = relative.query;
						result.host = relative.host || '';
						result.auth = relative.auth;
						result.hostname = relative.hostname || relative.host;
						result.port = relative.port;
						// to support http.request
						if (result.pathname || result.search) {
							var p = result.pathname || '';
							var s = result.search || '';
							result.path = p + s;
						}
						result.slashes = result.slashes || relative.slashes;
						result.href = result.format();
						return result;
					}

					var isSourceAbs = result.pathname && result.pathname.charAt(0) === '/',
						isRelAbs = relative.host || (relative.pathname && relative.pathname.charAt(0) === '/'),
						mustEndAbs = isRelAbs || isSourceAbs || (result.host && relative.pathname),
						removeAllDots = mustEndAbs,
						srcPath = (result.pathname && result.pathname.split('/')) || [],
						relPath = (relative.pathname && relative.pathname.split('/')) || [],
						psychotic = result.protocol && !slashedProtocol[result.protocol];

					// if the url is a non-slashed url, then relative
					// links like ../.. should be able
					// to crawl up to the hostname, as well.  This is strange.
					// result.protocol has already been set by now.
					// Later on, put the first path part into the host field.
					if (psychotic) {
						result.hostname = '';
						result.port = null;
						if (result.host) {
							if (srcPath[0] === '') srcPath[0] = result.host;
							else srcPath.unshift(result.host);
						}
						result.host = '';
						if (relative.protocol) {
							relative.hostname = null;
							relative.port = null;
							if (relative.host) {
								if (relPath[0] === '') relPath[0] = relative.host;
								else relPath.unshift(relative.host);
							}
							relative.host = null;
						}
						mustEndAbs = mustEndAbs && (relPath[0] === '' || srcPath[0] === '');
					}

					if (isRelAbs) {
						// it's absolute.
						result.host = relative.host || relative.host === '' ? relative.host : result.host;
						result.hostname =
							relative.hostname || relative.hostname === '' ? relative.hostname : result.hostname;
						result.search = relative.search;
						result.query = relative.query;
						srcPath = relPath;
						// fall through to the dot-handling below.
					} else if (relPath.length) {
						// it's relative
						// throw away the existing file, and take the new path instead.
						if (!srcPath) srcPath = [];
						srcPath.pop();
						srcPath = srcPath.concat(relPath);
						result.search = relative.search;
						result.query = relative.query;
					} else if (!util.isNullOrUndefined(relative.search)) {
						// just pull out the search.
						// like href='?foo'.
						// Put this after the other two cases because it simplifies the booleans
						if (psychotic) {
							result.hostname = result.host = srcPath.shift();
							//occationaly the auth can get stuck only in host
							//this especially happens in cases like
							//url.resolveObject('mailto:local1@domain1', 'local2@domain2')
							var authInHost =
								result.host && result.host.indexOf('@') > 0 ? result.host.split('@') : false;
							if (authInHost) {
								result.auth = authInHost.shift();
								result.host = result.hostname = authInHost.shift();
							}
						}
						result.search = relative.search;
						result.query = relative.query;
						//to support http.request
						if (!util.isNull(result.pathname) || !util.isNull(result.search)) {
							result.path =
								(result.pathname ? result.pathname : '') + (result.search ? result.search : '');
						}
						result.href = result.format();
						return result;
					}

					if (!srcPath.length) {
						// no path at all.  easy.
						// we've already handled the other stuff above.
						result.pathname = null;
						//to support http.request
						if (result.search) {
							result.path = '/' + result.search;
						} else {
							result.path = null;
						}
						result.href = result.format();
						return result;
					}

					// if a url ENDs in . or .., then it must get a trailing slash.
					// however, if it ends in anything else non-slashy,
					// then it must NOT get a trailing slash.
					var last = srcPath.slice(-1)[0];
					var hasTrailingSlash =
						((result.host || relative.host || srcPath.length > 1) && (last === '.' || last === '..')) ||
						last === '';

					// strip single dots, resolve double dots to parent dir
					// if the path tries to go above the root, `up` ends up > 0
					var up = 0;
					for (var i = srcPath.length; i >= 0; i--) {
						last = srcPath[i];
						if (last === '.') {
							srcPath.splice(i, 1);
						} else if (last === '..') {
							srcPath.splice(i, 1);
							up++;
						} else if (up) {
							srcPath.splice(i, 1);
							up--;
						}
					}

					// if the path is allowed to go above the root, restore leading ..s
					if (!mustEndAbs && !removeAllDots) {
						for (; up--; up) {
							srcPath.unshift('..');
						}
					}

					if (mustEndAbs && srcPath[0] !== '' && (!srcPath[0] || srcPath[0].charAt(0) !== '/')) {
						srcPath.unshift('');
					}

					if (hasTrailingSlash && srcPath.join('/').substr(-1) !== '/') {
						srcPath.push('');
					}

					var isAbsolute = srcPath[0] === '' || (srcPath[0] && srcPath[0].charAt(0) === '/');

					// put the host back
					if (psychotic) {
						result.hostname = result.host = isAbsolute ? '' : srcPath.length ? srcPath.shift() : '';
						//occationaly the auth can get stuck only in host
						//this especially happens in cases like
						//url.resolveObject('mailto:local1@domain1', 'local2@domain2')
						var authInHost = result.host && result.host.indexOf('@') > 0 ? result.host.split('@') : false;
						if (authInHost) {
							result.auth = authInHost.shift();
							result.host = result.hostname = authInHost.shift();
						}
					}

					mustEndAbs = mustEndAbs || (result.host && srcPath.length);

					if (mustEndAbs && !isAbsolute) {
						srcPath.unshift('');
					}

					if (!srcPath.length) {
						result.pathname = null;
						result.path = null;
					} else {
						result.pathname = srcPath.join('/');
					}

					//to support request.http
					if (!util.isNull(result.pathname) || !util.isNull(result.search)) {
						result.path = (result.pathname ? result.pathname : '') + (result.search ? result.search : '');
					}
					result.auth = relative.auth || result.auth;
					result.slashes = result.slashes || relative.slashes;
					result.href = result.format();
					return result;
				};

				Url.prototype.parseHost = function () {
					var host = this.host;
					var port = portPattern.exec(host);
					if (port) {
						port = port[0];
						if (port !== ':') {
							this.port = port.substr(1);
						}
						host = host.substr(0, host.length - port.length);
					}
					if (host) this.hostname = host;
				};
			},
			{ './util': 12, punycode: 7, querystring: 10 },
		],
		12: [
			function (require, module, exports) {
				'use strict';

				module.exports = {
					isString: function (arg) {
						return typeof arg === 'string';
					},
					isObject: function (arg) {
						return typeof arg === 'object' && arg !== null;
					},
					isNull: function (arg) {
						return arg === null;
					},
					isNullOrUndefined: function (arg) {
						return arg == null;
					},
				};
			},
			{},
		],
		13: [
			function (require, module, exports) {
				rtlcss = require('rtlcss');
			},
			{ rtlcss: 18 },
		],
		14: [
			function (require, module, exports) {
				// This alphabet uses `A-Za-z0-9_-` symbols. The genetic algorithm helped
				// optimize the gzip compression for this alphabet.
				let urlAlphabet = 'ModuleSymbhasOwnPr-0123456789ABCDEFGHNRVfgctiUvz_KqYTJkLxpZXIjQW';

				let customAlphabet = (alphabet, size) => {
					return () => {
						let id = '';
						// A compact alternative for `for (var i = 0; i < step; i++)`.
						let i = size;
						while (i--) {
							// `| 0` is more compact and faster than `Math.floor()`.
							id += alphabet[(Math.random() * alphabet.length) | 0];
						}
						return id;
					};
				};

				let nanoid = (size = 21) => {
					let id = '';
					// A compact alternative for `for (var i = 0; i < step; i++)`.
					let i = size;
					while (i--) {
						// `| 0` is more compact and faster than `Math.floor()`.
						id += urlAlphabet[(Math.random() * 64) | 0];
					}
					return id;
				};

				module.exports = { nanoid, customAlphabet };
			},
			{},
		],
		15: [
			function (require, module, exports) {
				'use strict';
				let options;
				const config = {};
				const corePlugin = require('./plugin.js');

				function optionOrDefault(option, def) {
					return option in options ? options[option] : def;
				}

				function addKey(key, def) {
					config[key] = optionOrDefault(key, def);
				}

				function main(opts, plugins, hooks) {
					options = opts || {};
					hooks = hooks || {};
					addKey('autoRename', false);
					addKey('autoRenameStrict', false);
					addKey('blacklist', {});
					addKey('clean', true);
					addKey('greedy', false);
					addKey('processUrls', false);
					addKey('stringMap', []);
					addKey('useCalc', false);

					// default strings map
					if (Array.isArray(config.stringMap)) {
						let hasLeftRight, hasLtrRtl;
						for (let x = 0; x < config.stringMap.length; x++) {
							const map = config.stringMap[x];
							if (hasLeftRight && hasLtrRtl) {
								break;
							} else if (map.name === 'left-right') {
								hasLeftRight = true;
							} else if (map.name === 'ltr-rtl') {
								hasLtrRtl = true;
							}
						}
						if (!hasLeftRight) {
							config.stringMap.push({
								name: 'left-right',
								priority: 100,
								exclusive: false,
								search: ['left', 'Left', 'LEFT'],
								replace: ['right', 'Right', 'RIGHT'],
								options: { scope: '*', ignoreCase: false },
							});
						}
						if (!hasLtrRtl) {
							config.stringMap.push({
								name: 'ltr-rtl',
								priority: 100,
								exclusive: false,
								search: ['ltr', 'Ltr', 'LTR'],
								replace: ['rtl', 'Rtl', 'RTL'],
								options: { scope: '*', ignoreCase: false },
							});
						}
						config.stringMap.sort(function (a, b) {
							return a.priority - b.priority;
						});
					}

					// plugins
					config.plugins = [];

					if (Array.isArray(plugins)) {
						if (
							!plugins.some(function (plugin) {
								return plugin.name === 'rtlcss';
							})
						) {
							config.plugins.push(corePlugin);
						}
						config.plugins = config.plugins.concat(plugins);
					} else if (!plugins || plugins.name !== 'rtlcss') {
						config.plugins.push(corePlugin);
					}
					config.plugins.sort(function (a, b) {
						return a.priority - b.priority;
					});

					// hooks
					config.hooks = { pre: function () {}, post: function () {} };
					if (typeof hooks.pre === 'function') {
						config.hooks.pre = hooks.pre;
					}
					if (typeof hooks.post === 'function') {
						config.hooks.post = hooks.post;
					}

					return config;
				}
				module.exports.configure = main;
			},
			{ './plugin.js': 17 },
		],
		16: [
			function (require, module, exports) {
				module.exports = function (comment) {
					let pos = 0;
					let value = comment.text;
					const match = value.match(/^\s*!?\s*rtl:/);
					let meta;

					if (match) {
						meta = {
							source: comment,
							name: '',
							param: '',
							begin: true,
							end: true,
							blacklist: false,
							preserve: false,
						};
						value = value.slice(match[0].length);
						pos = value.indexOf(':');

						if (pos > -1) {
							meta.name = value.slice(0, pos);
							// begin/end are always true, unless one of them actually exists.
							meta.begin = meta.name !== 'end';
							meta.end = meta.name !== 'begin';
							if (meta.name === 'begin' || meta.name === 'end') {
								value = value.slice(meta.name.length + 1);
								pos = value.indexOf(':');
								if (pos > -1) {
									meta.name = value.slice(0, pos);
									value = value.slice(pos);
									meta.param = value.slice(1);
								} else {
									meta.name = value;
								}
							} else {
								meta.param = value.slice(pos + 1);
							}
						} else {
							meta.name = value;
						}
					}
					return meta;
				};
			},
			{},
		],
		17: [
			function (require, module, exports) {
				'use strict';
				const config = require('./config.js');
				const util = require('./util.js');
				module.exports = {
					name: 'rtlcss',
					priority: 100,
					directives: {
						control: {
							ignore: {
								expect: { atrule: true, comment: true, decl: true, rule: true },
								endNode: null,
								begin: function (node, metadata, context) {
									// find the ending node in case of self closing directive
									if (!this.endNode && metadata.begin && metadata.end) {
										let n = node;
										while (n && n.nodes) {
											n = n.nodes[n.nodes.length - 1];
										}
										this.endNode = n;
									}
									let prevent = true;
									if (node.type === 'comment' && node.text.match(/^\s*!?\s*rtl:end:ignore/)) {
										prevent = false;
									}
									return prevent;
								},
								end: function (node, metadata, context) {
									// end if:
									//  1. block directive and the node is comment
									//  2. self closing directive and node is endNode
									if (
										(metadata.begin !== metadata.end && node.type === 'comment') ||
										(metadata.begin && metadata.end && node === this.endNode)
									) {
										// clear ending node
										this.endNode = null;
										return true;
									}
									return false;
								},
							},
							rename: {
								expect: { rule: true },
								begin: function (node, metadata, context) {
									node.selector = context.util.applyStringMap(node.selector, false);
									return false;
								},
								end: function (node, context) {
									return true;
								},
							},
							raw: {
								expect: { self: true },
								begin: function (node, metadata, context) {
									const nodes = context.postcss.parse(metadata.param, {
										from: node.source.input.from,
									});
									nodes.walk(function (node) {
										node[context.symbol] = true;
									});
									node.parent.insertBefore(node, nodes);
									return true;
								},
								end: function (node, context) {
									return true;
								},
							},
							remove: {
								expect: { atrule: true, rule: true, decl: true },
								begin: function (node, metadata, context) {
									let prevent = false;
									switch (node.type) {
										case 'atrule':
										case 'rule':
										case 'decl':
											prevent = true;
											node.remove();
									}
									return prevent;
								},
								end: function (node, metadata, context) {
									return true;
								},
							},
							options: {
								expect: { self: true },
								stack: [],
								begin: function (node, metadata, context) {
									this.stack.push(util.extend({}, context.config));
									let options;
									try {
										options = JSON.parse(metadata.param);
									} catch (e) {
										throw node.error('Invlaid options object', { details: e });
									}
									context.config = config.configure(options, context.config.plugins);
									context.util = util.configure(context.config);
									return true;
								},
								end: function (node, metadata, context) {
									const config = this.stack.pop();
									if (config && !metadata.begin) {
										context.config = config;
										context.util = util.configure(context.config);
									}
									return true;
								},
							},
							config: {
								expect: { self: true },
								expr: {
									fn: /function([^(]*)\(([^()]*?)\)[^{]*\{([^]*)\}/gi,
									rx: /\/([^/]*)\/(.*)/gi,
								},
								stack: [],
								begin: function (node, metadata, context) {
									this.stack.push(util.extend({}, context.config));
									let configuration;
									try {
										configuration = eval('(' + metadata.param + ')'); // eslint-disable-line no-eval
									} catch (e) {
										throw node.error('Invlaid config object', { details: e });
									}
									context.config = config.configure(configuration.options, configuration.plugins);
									context.util = util.configure(context.config);
									return true;
								},
								end: function (node, metadata, context) {
									const config = this.stack.pop();
									if (config && !metadata.begin) {
										context.config = config;
										context.util = util.configure(context.config);
									}
									return true;
								},
							},
						},
						value: [
							{
								name: 'ignore',
								action: function (decl, expr, context) {
									return true;
								},
							},
							{
								name: 'prepend',
								action: function (decl, expr, context) {
									let prefix = '';
									decl.raws.value.raw.replace(expr, function (m, v) {
										prefix += v;
									});
									decl.value = decl.raws.value.raw = prefix + decl.raws.value.raw;
									return true;
								},
							},
							{
								name: 'append',
								action: function (decl, expr, context) {
									decl.value = decl.raws.value.raw = decl.raws.value.raw.replace(
										expr,
										function (match, value) {
											return match + value;
										},
									);
									return true;
								},
							},
							{
								name: 'insert',
								action: function (decl, expr, context) {
									decl.value = decl.raws.value.raw = decl.raws.value.raw.replace(
										expr,
										function (match, value) {
											return value + match;
										},
									);
									return true;
								},
							},
							{
								name: '',
								action: function (decl, expr, context) {
									decl.raws.value.raw.replace(expr, function (match, value) {
										decl.value = decl.raws.value.raw = value + match;
									});
									return true;
								},
							},
						],
					},
					processors: [
						{
							name: 'variable',
							expr: /^--/im,
							action: function (prop, value) {
								return { prop: prop, value: value };
							},
						},
						{
							name: 'direction',
							expr: /direction/im,
							action: function (prop, value, context) {
								return { prop: prop, value: context.util.swapLtrRtl(value) };
							},
						},
						{
							name: 'left',
							expr: /left/im,
							action: function (prop, value, context) {
								return {
									prop: prop.replace(this.expr, function () {
										return 'right';
									}),
									value: value,
								};
							},
						},
						{
							name: 'right',
							expr: /right/im,
							action: function (prop, value, context) {
								return {
									prop: prop.replace(this.expr, function () {
										return 'left';
									}),
									value: value,
								};
							},
						},
						{
							name: 'four-value syntax',
							expr: /^(margin|padding|border-(color|style|width))$/gi,
							cache: null,
							action: function (prop, value, context) {
								if (this.cache === null) {
									this.cache = {
										match: /[^\s\uFFFD]+/g,
									};
								}
								const state = context.util.guardFunctions(value);
								const result = state.value.match(this.cache.match);
								if (
									result &&
									result.length === 4 &&
									(state.store.length > 0 || result[1] !== result[3])
								) {
									let i = 0;
									state.value = state.value.replace(this.cache.match, function () {
										return result[(4 - i++) % 4];
									});
								}
								return { prop: prop, value: context.util.unguardFunctions(state) };
							},
						},
						{
							name: 'border radius',
							expr: /border-radius/gi,
							cache: null,
							flip: function (value) {
								const parts = value.match(this.cache.match);
								let i;
								if (parts) {
									switch (parts.length) {
										case 2:
											i = 1;
											if (parts[0] !== parts[1]) {
												value = value.replace(this.cache.match, function () {
													return parts[i--];
												});
											}
											break;
										case 3:
											// preserve leading whitespace.
											value = value.replace(this.cache.white, function (m) {
												return m + parts[1] + ' ';
											});
											break;
										case 4:
											i = 0;
											if (parts[0] !== parts[1] || parts[2] !== parts[3]) {
												value = value.replace(this.cache.match, function () {
													return parts[(5 - i++) % 4];
												});
											}
											break;
									}
								}
								return value;
							},
							action: function (prop, value, context) {
								if (this.cache === null) {
									this.cache = {
										match: /[^\s\uFFFD]+/g,
										slash: /[^/]+/g,
										white: /(^\s*)/,
									};
								}
								const state = context.util.guardFunctions(value);
								state.value = state.value.replace(
									this.cache.slash,
									function (m) {
										return this.flip(m);
									}.bind(this),
								);
								return { prop: prop, value: context.util.unguardFunctions(state) };
							},
						},
						{
							name: 'shadow',
							expr: /shadow/gi,
							cache: null,
							action: function (prop, value, context) {
								if (this.cache === null) {
									this.cache = {
										replace: /[^,]+/g,
									};
								}
								const colorSafe = context.util.guardHexColors(value);
								const funcSafe = context.util.guardFunctions(colorSafe.value);
								funcSafe.value = funcSafe.value.replace(this.cache.replace, function (m) {
									return context.util.negate(m);
								});
								colorSafe.value = context.util.unguardFunctions(funcSafe);
								return { prop: prop, value: context.util.unguardHexColors(colorSafe) };
							},
						},
						{
							name: 'transform and perspective origin',
							expr: /(?:transform|perspective)-origin/gi,
							cache: null,
							flip: function (value, context) {
								if (value === '0') {
									value = '100%';
								} else if (value.match(this.cache.percent)) {
									value = context.util.complement(value);
								} else if (value.match(this.cache.length)) {
									value = context.util.flipLength(value);
								}
								return value;
							},
							action: function (prop, value, context) {
								if (this.cache === null) {
									this.cache = {
										match: context.util.regex(['calc', 'percent', 'length'], 'g'),
										percent: context.util.regex(['calc', 'percent'], 'i'),
										length: context.util.regex(['length'], 'gi'),
										xKeyword: /(left|right)/i,
									};
								}
								if (value.match(this.cache.xKeyword)) {
									value = context.util.swapLeftRight(value);
								} else {
									const state = context.util.guardFunctions(value);
									const parts = state.value.match(this.cache.match);
									if (parts && parts.length > 0) {
										parts[0] = this.flip(parts[0], context);
										state.value = state.value.replace(this.cache.match, function () {
											return parts.shift();
										});
										value = context.util.unguardFunctions(state);
									}
								}
								return { prop: prop, value: value };
							},
						},
						{
							name: 'transform',
							expr: /^(?!text-).*?transform$/gi,
							cache: null,
							flip: function (value, process, context) {
								let i = 0;
								return value.replace(this.cache.unit, function (num) {
									return process(++i, num);
								});
							},
							flipMatrix: function (value, context) {
								return this.flip(
									value,
									function (i, num) {
										if (i === 2 || i === 3 || i === 5) {
											return context.util.negate(num);
										}
										return num;
									},
									context,
								);
							},
							flipMatrix3D: function (value, context) {
								return this.flip(
									value,
									function (i, num) {
										if (i === 2 || i === 4 || i === 5 || i === 13) {
											return context.util.negate(num);
										}
										return num;
									},
									context,
								);
							},
							flipRotate3D: function (value, context) {
								return this.flip(
									value,
									function (i, num) {
										if (i === 1 || i === 4) {
											return context.util.negate(num);
										}
										return num;
									},
									context,
								);
							},
							action: function (prop, value, context) {
								if (this.cache === null) {
									this.cache = {
										negatable: /((translate)(x|3d)?|rotate(z|y)?)$/gi,
										unit: context.util.regex(['calc', 'number'], 'g'),
										matrix: /matrix$/i,
										matrix3D: /matrix3d$/i,
										skewXY: /skew(x|y)?$/i,
										rotate3D: /rotate3d$/i,
									};
								}
								const state = context.util.guardFunctions(value);
								return {
									prop: prop,
									value: context.util.unguardFunctions(
										state,
										function (v, n) {
											if (n.length) {
												if (n.match(this.cache.matrix3D)) {
													v = this.flipMatrix3D(v, context);
												} else if (n.match(this.cache.matrix)) {
													v = this.flipMatrix(v, context);
												} else if (n.match(this.cache.rotate3D)) {
													v = this.flipRotate3D(v, context);
												} else if (n.match(this.cache.skewXY)) {
													v = context.util.negateAll(v);
												} else if (n.match(this.cache.negatable)) {
													v = context.util.negate(v);
												}
											}
											return v;
										}.bind(this),
									),
								};
							},
						},
						{
							name: 'transition',
							expr: /transition(-property)?$/i,
							action: function (prop, value, context) {
								return { prop: prop, value: context.util.swapLeftRight(value) };
							},
						},
						{
							name: 'background',
							expr: /background(-position(-x)?|-image)?$/i,
							cache: null,
							flip: function (value, context) {
								const state = util.saveTokens(value, true);
								const parts = state.value.match(this.cache.match);

								if (parts && parts.length > 0) {
									const keywords = (state.value.match(this.cache.position) || '').length;
									if (/* edge offsets */ parts.length >= 3 || /* keywords only */ keywords === 2) {
										state.value = util.swapLeftRight(state.value);
									} else {
										parts[0] =
											parts[0] === '0'
												? '100%'
												: parts[0].match(this.cache.percent)
												? context.util.complement(parts[0])
												: parts[0].match(this.cache.length)
												? context.util.flipLength(parts[0])
												: context.util.swapLeftRight(parts[0]);
										state.value = state.value.replace(this.cache.match, function () {
											return parts.shift();
										});
									}
								}
								return util.restoreTokens(state);
							},
							update: function (context, value, name) {
								if (name.match(this.cache.gradient)) {
									value = context.util.swapLeftRight(value);
									if (value.match(this.cache.angle)) {
										value = context.util.negate(value);
									}
								} else if (
									(context.config.processUrls === true || context.config.processUrls.decl === true) &&
									name.match(this.cache.url)
								) {
									value = context.util.applyStringMap(value, true);
								}
								return value;
							},
							action: function (prop, value, context) {
								if (this.cache === null) {
									this.cache = {
										match: context.util.regex(['position', 'percent', 'length', 'calc'], 'ig'),
										percent: context.util.regex(['calc', 'percent'], 'i'),
										position: context.util.regex(['position'], 'g'),
										length: context.util.regex(['length'], 'gi'),
										gradient: /gradient$/i,
										angle: /\d+(deg|g?rad|turn)/i,
										url: /^url/i,
									};
								}
								const colorSafe = context.util.guardHexColors(value);
								const funcSafe = context.util.guardFunctions(colorSafe.value);
								const parts = funcSafe.value.split(',');
								const lprop = prop.toLowerCase();
								if (lprop !== 'background-image') {
									for (let x = 0; x < parts.length; x++) {
										parts[x] = this.flip(parts[x], context);
									}
								}
								funcSafe.value = parts.join(',');
								colorSafe.value = context.util.unguardFunctions(
									funcSafe,
									this.update.bind(this, context),
								);
								return {
									prop: prop,
									value: context.util.unguardHexColors(colorSafe),
								};
							},
						},
						{
							name: 'keyword',
							expr: /float|clear|text-align/i,
							action: function (prop, value, context) {
								return { prop: prop, value: context.util.swapLeftRight(value) };
							},
						},
						{
							name: 'cursor',
							expr: /cursor/i,
							cache: null,
							update: function (context, value, name) {
								if (
									(context.config.processUrls === true || context.config.processUrls.decl === true) &&
									name.match(this.cache.url)
								) {
									value = context.util.applyStringMap(value, true);
								}
								return value;
							},
							flip: function (value) {
								return value.replace(
									this.cache.replace,
									function (s, m) {
										return s.replace(
											m,
											m
												.replace(this.cache.e, '*')
												.replace(this.cache.w, 'e')
												.replace(this.cache.star, 'w'),
										);
									}.bind(this),
								);
							},
							action: function (prop, value, context) {
								if (this.cache === null) {
									this.cache = {
										replace: /\b(ne|nw|se|sw|nesw|nwse)-resize/gi,
										url: /^url/i,
										e: /e/i,
										w: /w/i,
										star: /\*/i,
									};
								}
								const state = context.util.guardFunctions(value);
								const parts = state.value.split(',');
								for (let x = 0; x < parts.length; x++) {
									parts[x] = this.flip(parts[x]);
								}
								state.value = parts.join(',');
								return {
									prop: prop,
									value: context.util.unguardFunctions(state, this.update.bind(this, context)),
								};
							},
						},
					],
				};
			},
			{ './config.js': 15, './util.js': 20 },
		],
		18: [
			function (require, module, exports) {
				/*
				 * RTLCSS https://github.com/MohammadYounes/rtlcss
				 * Framework for transforming Cascading Style Sheets (CSS) from Left-To-Right (LTR) to Right-To-Left (RTL).
				 * Copyright 2017 Mohammad Younes.
				 * Licensed under MIT <http://opensource.org/licenses/mit-license.php>
				 * */
				'use strict';
				const postcss = require('postcss');
				const state = require('./state.js');
				const config = require('./config.js');
				const util = require('./util.js');

				module.exports = function (options, plugins, hooks) {
					const processed = Symbol('processed');
					const configuration = config.configure(options, plugins, hooks);
					const context = {
						// provides access to postcss
						postcss: postcss,
						// provides access to the current configuration
						config: configuration,
						// provides access to utilities object
						util: util.configure(configuration),
						// processed symbol
						symbol: processed,
					};
					let flipped = 0;
					const toBeRenamed = {};

					function shouldProcess(node, result) {
						if (!node[processed]) {
							let prevent = false;
							state.walk(function (current) {
								// check if current directive is expecting this node
								if (!current.metadata.blacklist && current.directive.expect[node.type]) {
									// perform action and prevent further processing if result equals true
									if (current.directive.begin(node, current.metadata, context)) {
										prevent = true;
									}
									// if should end? end it.
									if (
										current.metadata.end &&
										current.directive.end(node, current.metadata, context)
									) {
										state.pop(current);
									}
								}
							});
							node[processed] = true;
							return !prevent;
						}
						return false;
					}
					return {
						postcssPlugin: 'rtlcss',
						Once(root, { result }) {
							context.config.hooks.pre(root, postcss);
							shouldProcess(root, result);
						},
						Rule(node, { result }) {
							if (shouldProcess(node, result)) {
								// new rule, reset flipped decl count to zero
								flipped = 0;
							}
						},
						AtRule(node, { result }) {
							if (shouldProcess(node, result)) {
								// @rules requires url flipping only
								if (context.config.processUrls === true || context.config.processUrls.atrule === true) {
									const params = context.util.applyStringMap(node.params, true);
									node.params = params;
								}
							}
						},
						Comment(node, { result }) {
							if (shouldProcess(node, result)) {
								state.parse(node, result, function (current) {
									let push = true;
									if (current.directive === null) {
										current.preserve = !context.config.clean;
										context.util.each(context.config.plugins, function (plugin) {
											const blacklist = context.config.blacklist[plugin.name];
											if (blacklist && blacklist[current.metadata.name] === true) {
												current.metadata.blacklist = true;
												if (current.metadata.end) {
													push = false;
												}
												if (current.metadata.begin) {
													result.warn(
														'directive "' +
															plugin.name +
															'.' +
															current.metadata.name +
															'" is blacklisted.',
														{ node: current.source },
													);
												}
												// break each
												return false;
											}
											current.directive = plugin.directives.control[current.metadata.name];
											if (current.directive) {
												// break each
												return false;
											}
										});
									}
									if (current.directive) {
										if (!current.metadata.begin && current.metadata.end) {
											if (current.directive.end(node, current.metadata, context)) {
												state.pop(current);
											}
											push = false;
										} else if (
											current.directive.expect.self &&
											current.directive.begin(node, current.metadata, context)
										) {
											if (
												current.metadata.end &&
												current.directive.end(node, current.metadata, context)
											) {
												push = false;
											}
										}
									} else if (!current.metadata.blacklist) {
										push = false;
										result.warn('unsupported directive "' + current.metadata.name + '".', {
											node: current.source,
										});
									}
									return push;
								});
							}
						},
						Declaration(node, { result }) {
							if (shouldProcess(node, result)) {
								// if broken by a matching value directive .. break
								if (
									!context.util.each(context.config.plugins, function (plugin) {
										return context.util.each(plugin.directives.value, function (directive) {
											if (node.raws.value && node.raws.value.raw) {
												const expr = context.util.regexDirective(directive.name);
												if (expr.test(node.raws.value.raw)) {
													expr.lastIndex = 0;
													if (directive.action(node, expr, context)) {
														if (context.config.clean) {
															node.value = node.raws.value.raw = context.util.trimDirective(
																node.raws.value.raw,
															);
														}
														flipped++;
														// break
														return false;
													}
												}
											}
										});
									})
								)
									return;
								// loop over all plugins/property processors
								context.util.each(context.config.plugins, function (plugin) {
									return context.util.each(plugin.processors, function (processor) {
										if (node.prop.match(processor.expr)) {
											const raw =
												node.raws.value && node.raws.value.raw
													? node.raws.value.raw
													: node.value;
											const state = context.util.saveComments(raw);
											const pair = processor.action(node.prop, state.value, context);
											state.value = pair.value;
											pair.value = context.util.restoreComments(state);
											if (pair.prop !== node.prop || pair.value !== raw) {
												flipped++;
												node.prop = pair.prop;
												node.value = pair.value;
											}
											// match found, break
											return false;
										}
									});
								});
								// if last decl, apply auto rename
								// decl. may be found inside @rules
								if (
									context.config.autoRename &&
									!flipped &&
									node.parent.type === 'rule' &&
									context.util.isLastOfType(node)
								) {
									const renamed = context.util.applyStringMap(node.parent.selector);
									if (context.config.autoRenameStrict === true) {
										const pair = toBeRenamed[renamed];
										if (pair) {
											pair.selector = node.parent.selector;
											node.parent.selector = renamed;
										} else {
											toBeRenamed[node.parent.selector] = node.parent;
										}
									} else {
										node.parent.selector = renamed;
									}
								}
							}
						},
						OnceExit(root, { result }) {
							state.walk(function (item) {
								result.warn('unclosed directive "' + item.metadata.name + '".', { node: item.source });
							});
							Object.keys(toBeRenamed).forEach(function (key) {
								result.warn('renaming skipped due to lack of a matching pair.', {
									node: toBeRenamed[key],
								});
							});
							context.config.hooks.post(root, postcss);
						},
					};
				};

				module.exports.postcss = true;

				/**
				 * Creates a new RTLCSS instance, process the input and return its result.
				 * @param {String}  css  A string containing input CSS.
				 * @param {Object}  options  An object containing RTLCSS settings.
				 * @param {Object|Array}  plugins An array containing a list of RTLCSS plugins or a single RTLCSS plugin.
				 * @param {Object}  hooks An object containing pre/post hooks.
				 * @returns {String} A string contining the RTLed css.
				 */
				module.exports.process = function (css, options, plugins, hooks) {
					return postcss([this(options, plugins, hooks)]).process(css).css;
				};

				/**
				 * Creates a new instance of RTLCSS using the passed configuration object
				 * @param {Object}  config  An object containing RTLCSS options, plugins and hooks.
				 * @returns {Object}  A new RTLCSS instance.
				 */
				module.exports.configure = function (config) {
					config = config || {};
					return postcss([this(config.options, config.plugins, config.hooks)]);
				};
			},
			{ './config.js': 15, './state.js': 19, './util.js': 20, postcss: 34 },
		],
		19: [
			function (require, module, exports) {
				'use strict';
				const directiveParser = require('./directive-parser.js');
				module.exports = {
					stack: [],
					pop: function (current) {
						const index = this.stack.indexOf(current);
						if (index !== -1) {
							this.stack.splice(index, 1);
						}
						if (!current.preserve) {
							current.source.remove();
						}
					},
					parse: function (node, lazyResult, callback) {
						let current;
						const metadata = directiveParser(node);
						if (metadata) {
							if (!metadata.begin && metadata.end) {
								this.walk(
									function (item) {
										if (metadata.name === item.metadata.name) {
											this.pop(item);
											current = {
												metadata: metadata,
												directive: item.directive,
												source: node,
												preserve: item.preserve,
											};
											return false;
										}
									}.bind(this),
								);
							} else {
								current = { metadata: metadata, directive: null, source: node, preserve: null };
							}

							if (current === undefined) {
								lazyResult.warn('found end "' + metadata.name + '" without a matching begin.', {
									node: node,
								});
							} else if (callback(current)) {
								this.stack.push(current);
							} else if (!current.preserve) {
								current.source.remove();
							}
						}
					},
					walk: function (callback) {
						let len = this.stack.length;
						while (--len > -1) {
							if (!callback(this.stack[len])) {
								break;
							}
						}
					},
				};
			},
			{ './directive-parser.js': 16 },
		],
		20: [
			function (require, module, exports) {
				'use strict';
				let config;
				let tokenId = 0;

				const CHAR_COMMENT_REPLACEMENT = '\uFFFD'; // �
				const CHAR_TOKEN_REPLACEMENT = '\u00A4'; // ¤
				const CHAR_TOKEN_START = '\u00AB'; // «
				const CHAR_TOKEN_END = '\u00BB'; // »

				const REGEX_COMMENT_REPLACEMENT = new RegExp(CHAR_COMMENT_REPLACEMENT, 'ig');
				const REGEX_TOKEN_REPLACEMENT = new RegExp(CHAR_TOKEN_REPLACEMENT, 'ig');

				const PATTERN_NUMBER = '\\-?(\\d*?\\.\\d+|\\d+)';
				const PATTERN_NUMBER_WITH_CALC =
					'(calc' + CHAR_TOKEN_REPLACEMENT + ')|(' + PATTERN_NUMBER + ')(?!d\\()';
				const PATTERN_TOKEN = CHAR_TOKEN_START + '\\d+:\\d+' + CHAR_TOKEN_END; // «offset:index»
				const PATTERN_TOKEN_WITH_NAME = '\\w*?' + CHAR_TOKEN_START + '\\d+:\\d+' + CHAR_TOKEN_END; // «offset:index»

				const REGEX_COMMENT = /\/\*[^]*?\*\//gim; // none-greedy
				const REGEX_DIRECTIVE = /\/\*\s*(?:!)?\s*rtl:[^]*?\*\//gim;
				const REGEX_ESCAPE = /[.*+?^${}()|[\]\\]/g;
				const REGEX_FUNCTION = /\([^()]+\)/i;
				const REGEX_HEX_COLOR = /#[a-f0-9]{3,6}/gi;
				const REGEX_CALC = /calc/;
				const REGEX_TOKENS = new RegExp(PATTERN_TOKEN, 'ig');
				const REGEX_TOKENS_WITH_NAME = new RegExp(PATTERN_TOKEN_WITH_NAME, 'ig');

				const REGEX_COMPLEMENT = new RegExp(PATTERN_NUMBER_WITH_CALC, 'i');
				const REGEX_NEGATE_ALL = new RegExp(PATTERN_NUMBER_WITH_CALC, 'ig');
				const REGEX_NEGATE_ONE = new RegExp(PATTERN_NUMBER_WITH_CALC, 'i');

				const DEFAULT_STRING_MAP_OPTIONS = { scope: '*', ignoreCase: true };

				function compare(what, to, ignoreCase) {
					if (ignoreCase) {
						return what.toLowerCase() === to.toLowerCase();
					}
					return what === to;
				}

				function escapeRegExp(string) {
					return string.replace(REGEX_ESCAPE, '\\$&');
				}

				module.exports = {
					extend: function (dest, src) {
						if (typeof dest === 'undefined' || typeof dest !== 'object') {
							dest = {};
						}
						for (const prop in src) {
							if (!Object.prototype.hasOwnProperty.call(dest, prop)) {
								dest[prop] = src[prop];
							}
						}
						return dest;
					},
					swap: function (value, a, b, options) {
						let expr = escapeRegExp(a) + '|' + escapeRegExp(b);
						options = options || DEFAULT_STRING_MAP_OPTIONS;
						const greedy = Object.prototype.hasOwnProperty.call(options, 'greedy')
							? options.greedy
							: config.greedy;
						if (!greedy) {
							expr = '\\b(' + expr + ')\\b';
						}
						const flags = options.ignoreCase ? 'img' : 'mg';
						return value.replace(new RegExp(expr, flags), function (m) {
							return compare(m, a, options.ignoreCase) ? b : a;
						});
					},
					swapLeftRight: function (value) {
						return this.swap(value, 'left', 'right');
					},
					swapLtrRtl: function (value) {
						return this.swap(value, 'ltr', 'rtl');
					},
					applyStringMap: function (value, isUrl) {
						let result = value;
						for (let x = 0; x < config.stringMap.length; x++) {
							const map = config.stringMap[x];
							const options = this.extend(map.options, DEFAULT_STRING_MAP_OPTIONS);
							if (
								options.scope === '*' ||
								(isUrl && options.scope === 'url') ||
								(!isUrl && options.scope === 'selector')
							) {
								if (Array.isArray(map.search) && Array.isArray(map.replace)) {
									for (let mapIndex = 0; mapIndex < map.search.length; mapIndex++) {
										result = this.swap(
											result,
											map.search[mapIndex],
											map.replace[mapIndex % map.search.length],
											options,
										);
									}
								} else {
									result = this.swap(result, map.search, map.replace, options);
								}
								if (map.exclusive === true) {
									break;
								}
							}
						}
						return result;
					},
					negate: function (value) {
						const state = this.saveTokens(value);
						state.value = state.value.replace(REGEX_NEGATE_ONE, function (num) {
							return REGEX_TOKEN_REPLACEMENT.test(num)
								? num.replace(REGEX_TOKEN_REPLACEMENT, function (m) {
										return '(-1*' + m + ')';
								  })
								: parseFloat(num, 10) * -1;
						});
						return this.restoreTokens(state);
					},
					negateAll: function (value) {
						const state = this.saveTokens(value);
						state.value = state.value.replace(REGEX_NEGATE_ALL, function (num) {
							return REGEX_TOKEN_REPLACEMENT.test(num)
								? num.replace(REGEX_TOKEN_REPLACEMENT, function (m) {
										return '(-1*' + m + ')';
								  })
								: parseFloat(num, 10) * -1;
						});
						return this.restoreTokens(state);
					},
					complement: function (value) {
						const state = this.saveTokens(value);
						state.value = state.value.replace(REGEX_COMPLEMENT, function (num) {
							return REGEX_TOKEN_REPLACEMENT.test(num)
								? num.replace(REGEX_TOKEN_REPLACEMENT, function (m) {
										return '(100% - ' + m + ')';
								  })
								: 100 - parseFloat(num, 10);
						});
						return this.restoreTokens(state);
					},
					flipLength: function (value) {
						return config.useCalc ? 'calc(100% - ' + value + ')' : value;
					},
					save: function (what, who, replacement, restorer, exclude) {
						const state = {
							value: who,
							store: [],
							replacement: replacement,
							restorer: restorer,
						};
						state.value = state.value.replace(what, function (c) {
							if (exclude && c.match(exclude)) {
								return c;
							} else {
								state.store.push(c);
								return state.replacement;
							}
						});
						return state;
					},
					restore: function (state) {
						let index = 0;
						const result = state.value.replace(state.restorer, function () {
							return state.store[index++];
						});
						state.store.length = 0;
						return result;
					},
					saveComments: function (value) {
						return this.save(REGEX_COMMENT, value, CHAR_COMMENT_REPLACEMENT, REGEX_COMMENT_REPLACEMENT);
					},
					restoreComments: function (state) {
						return this.restore(state);
					},
					saveTokens: function (value, excludeCalc) {
						return excludeCalc === true
							? this.save(
									REGEX_TOKENS_WITH_NAME,
									value,
									CHAR_TOKEN_REPLACEMENT,
									REGEX_TOKEN_REPLACEMENT,
									REGEX_CALC,
							  )
							: this.save(REGEX_TOKENS, value, CHAR_TOKEN_REPLACEMENT, REGEX_TOKEN_REPLACEMENT);
					},
					restoreTokens: function (state) {
						return this.restore(state);
					},
					guard: function (what, who, indexed) {
						const state = {
							value: who,
							store: [],
							offset: tokenId++,
							token: CHAR_TOKEN_START + tokenId,
							indexed: indexed === true,
						};
						if (state.indexed === true) {
							while (what.test(state.value)) {
								state.value = state.value.replace(what, function (m) {
									state.store.push(m);
									return state.token + ':' + state.store.length + CHAR_TOKEN_END;
								});
							}
						} else {
							state.value = state.value.replace(what, function (m) {
								state.store.push(m);
								return state.token + CHAR_TOKEN_END;
							});
						}
						return state;
					},
					unguard: function (state, callback) {
						if (state.indexed === true) {
							const detokenizer = new RegExp('(\\w*?)' + state.token + ':(\\d+)' + CHAR_TOKEN_END, 'i');
							while (detokenizer.test(state.value)) {
								state.value = state.value.replace(detokenizer, function (match, name, index) {
									const value = state.store[index - 1];
									if (typeof callback === 'function') {
										return name + callback(value, name);
									}
									return name + value;
								});
							}
							return state.value;
						} else {
							return state.value.replace(
								new RegExp('(\\w*?)' + state.token + CHAR_TOKEN_END, 'i'),
								function (match, name) {
									const value = state.store.shift();
									if (typeof callback === 'function') {
										return name + callback(value, name);
									}
									return name + value;
								},
							);
						}
					},
					guardHexColors: function (value) {
						return this.guard(REGEX_HEX_COLOR, value, true);
					},
					unguardHexColors: function (state, callback) {
						return this.unguard(state, callback);
					},
					guardFunctions: function (value) {
						return this.guard(REGEX_FUNCTION, value, true);
					},
					unguardFunctions: function (state, callback) {
						return this.unguard(state, callback);
					},
					trimDirective: function (value) {
						return value.replace(REGEX_DIRECTIVE, '');
					},
					regexCache: {},
					regexDirective: function (name) {
						// /(?:\/\*(?:!)?rtl:ignore(?::)?)([^]*?)(?:\*\/)/img
						this.regexCache[name] =
							this.regexCache[name] ||
							new RegExp(
								'(?:\\/\\*\\s*(?:!)?\\s*rtl:' +
									(name ? escapeRegExp(name) + '(?::)?' : '') +
									')([^]*?)(?:\\*\\/)',
								'img',
							);
						return this.regexCache[name];
					},
					regex: function (what, options) {
						what = what || [];
						let expression = '';
						for (let x = 0; x < what.length; x++) {
							switch (what[x]) {
								case 'percent':
									expression += '|(' + PATTERN_NUMBER + '%)';
									break;
								case 'length':
									expression +=
										'|(' + PATTERN_NUMBER + ')(?:ex|ch|r?em|vh|vw|vmin|vmax|px|mm|cm|in|pt|pc)?';
									break;
								case 'number':
									expression += '|(' + PATTERN_NUMBER + ')';
									break;
								case 'position':
									expression += '|(left|center|right|top|bottom)';
									break;
								case 'calc':
									expression += '|(calc' + PATTERN_TOKEN + ')';
									break;
							}
						}
						return new RegExp(expression.slice(1), options);
					},
					isLastOfType: function (node) {
						let isLast = true;
						let next = node.next();
						while (next) {
							if (next && next.type === node.type) {
								isLast = false;
								break;
							}
							next = next.next();
						}
						return isLast;
					},
					/**
					 * Simple breakable each: returning false in the callback will break the loop
					 * returns false if the loop was broken, otherwise true
					 */
					each: function (array, callback) {
						for (let len = 0; len < array.length; len++) {
							if (callback(array[len]) === false) {
								return false;
							}
						}
						return true;
					},
				};

				module.exports.configure = function (configuration) {
					config = configuration;
					return this;
				};
			},
			{},
		],
		21: [
			function (require, module, exports) {
				'use strict';

				let Container = require('./container');

				class AtRule extends Container {
					constructor(defaults) {
						super(defaults);
						this.type = 'atrule';
					}

					append(...children) {
						if (!this.proxyOf.nodes) this.nodes = [];
						return super.append(...children);
					}

					prepend(...children) {
						if (!this.proxyOf.nodes) this.nodes = [];
						return super.prepend(...children);
					}
				}

				module.exports = AtRule;
				AtRule.default = AtRule;

				Container.registerAtRule(AtRule);
			},
			{ './container': 23 },
		],
		22: [
			function (require, module, exports) {
				'use strict';

				let Node = require('./node');

				class Comment extends Node {
					constructor(defaults) {
						super(defaults);
						this.type = 'comment';
					}
				}

				module.exports = Comment;
				Comment.default = Comment;
			},
			{ './node': 31 },
		],
		23: [
			function (require, module, exports) {
				'use strict';

				let Declaration = require('./declaration');
				let { isClean } = require('./symbols');
				let Comment = require('./comment');
				let Node = require('./node');

				let parse, Rule, AtRule;

				function cleanSource(nodes) {
					return nodes.map(i => {
						if (i.nodes) i.nodes = cleanSource(i.nodes);
						delete i.source;
						return i;
					});
				}

				function markDirtyUp(node) {
					node[isClean] = false;
					if (node.proxyOf.nodes) {
						for (let i of node.proxyOf.nodes) {
							markDirtyUp(i);
						}
					}
				}

				// istanbul ignore next
				function rebuild(node) {
					if (node.type === 'atrule') {
						Object.setPrototypeOf(node, AtRule.prototype);
					} else if (node.type === 'rule') {
						Object.setPrototypeOf(node, Rule.prototype);
					} else if (node.type === 'decl') {
						Object.setPrototypeOf(node, Declaration.prototype);
					} else if (node.type === 'comment') {
						Object.setPrototypeOf(node, Comment.prototype);
					}

					if (node.nodes) {
						node.nodes.forEach(child => {
							rebuild(child);
						});
					}
				}

				class Container extends Node {
					push(child) {
						child.parent = this;
						this.proxyOf.nodes.push(child);
						return this;
					}

					each(callback) {
						if (!this.proxyOf.nodes) return undefined;
						let iterator = this.getIterator();

						let index, result;
						while (this.indexes[iterator] < this.proxyOf.nodes.length) {
							index = this.indexes[iterator];
							result = callback(this.proxyOf.nodes[index], index);
							if (result === false) break;

							this.indexes[iterator] += 1;
						}

						delete this.indexes[iterator];
						return result;
					}

					walk(callback) {
						return this.each((child, i) => {
							let result;
							try {
								result = callback(child, i);
							} catch (e) {
								throw child.addToError(e);
							}
							if (result !== false && child.walk) {
								result = child.walk(callback);
							}

							return result;
						});
					}

					walkDecls(prop, callback) {
						if (!callback) {
							callback = prop;
							return this.walk((child, i) => {
								if (child.type === 'decl') {
									return callback(child, i);
								}
							});
						}
						if (prop instanceof RegExp) {
							return this.walk((child, i) => {
								if (child.type === 'decl' && prop.test(child.prop)) {
									return callback(child, i);
								}
							});
						}
						return this.walk((child, i) => {
							if (child.type === 'decl' && child.prop === prop) {
								return callback(child, i);
							}
						});
					}

					walkRules(selector, callback) {
						if (!callback) {
							callback = selector;

							return this.walk((child, i) => {
								if (child.type === 'rule') {
									return callback(child, i);
								}
							});
						}
						if (selector instanceof RegExp) {
							return this.walk((child, i) => {
								if (child.type === 'rule' && selector.test(child.selector)) {
									return callback(child, i);
								}
							});
						}
						return this.walk((child, i) => {
							if (child.type === 'rule' && child.selector === selector) {
								return callback(child, i);
							}
						});
					}

					walkAtRules(name, callback) {
						if (!callback) {
							callback = name;
							return this.walk((child, i) => {
								if (child.type === 'atrule') {
									return callback(child, i);
								}
							});
						}
						if (name instanceof RegExp) {
							return this.walk((child, i) => {
								if (child.type === 'atrule' && name.test(child.name)) {
									return callback(child, i);
								}
							});
						}
						return this.walk((child, i) => {
							if (child.type === 'atrule' && child.name === name) {
								return callback(child, i);
							}
						});
					}

					walkComments(callback) {
						return this.walk((child, i) => {
							if (child.type === 'comment') {
								return callback(child, i);
							}
						});
					}

					append(...children) {
						for (let child of children) {
							let nodes = this.normalize(child, this.last);
							for (let node of nodes) this.proxyOf.nodes.push(node);
						}

						this.markDirty();

						return this;
					}

					prepend(...children) {
						children = children.reverse();
						for (let child of children) {
							let nodes = this.normalize(child, this.first, 'prepend').reverse();
							for (let node of nodes) this.proxyOf.nodes.unshift(node);
							for (let id in this.indexes) {
								this.indexes[id] = this.indexes[id] + nodes.length;
							}
						}

						this.markDirty();

						return this;
					}

					cleanRaws(keepBetween) {
						super.cleanRaws(keepBetween);
						if (this.nodes) {
							for (let node of this.nodes) node.cleanRaws(keepBetween);
						}
					}

					insertBefore(exist, add) {
						exist = this.index(exist);

						let type = exist === 0 ? 'prepend' : false;
						let nodes = this.normalize(add, this.proxyOf.nodes[exist], type).reverse();
						for (let node of nodes) this.proxyOf.nodes.splice(exist, 0, node);

						let index;
						for (let id in this.indexes) {
							index = this.indexes[id];
							if (exist <= index) {
								this.indexes[id] = index + nodes.length;
							}
						}

						this.markDirty();

						return this;
					}

					insertAfter(exist, add) {
						exist = this.index(exist);

						let nodes = this.normalize(add, this.proxyOf.nodes[exist]).reverse();
						for (let node of nodes) this.proxyOf.nodes.splice(exist + 1, 0, node);

						let index;
						for (let id in this.indexes) {
							index = this.indexes[id];
							if (exist < index) {
								this.indexes[id] = index + nodes.length;
							}
						}

						this.markDirty();

						return this;
					}

					removeChild(child) {
						child = this.index(child);
						this.proxyOf.nodes[child].parent = undefined;
						this.proxyOf.nodes.splice(child, 1);

						let index;
						for (let id in this.indexes) {
							index = this.indexes[id];
							if (index >= child) {
								this.indexes[id] = index - 1;
							}
						}

						this.markDirty();

						return this;
					}

					removeAll() {
						for (let node of this.proxyOf.nodes) node.parent = undefined;
						this.proxyOf.nodes = [];

						this.markDirty();

						return this;
					}

					replaceValues(pattern, opts, callback) {
						if (!callback) {
							callback = opts;
							opts = {};
						}

						this.walkDecls(decl => {
							if (opts.props && !opts.props.includes(decl.prop)) return;
							if (opts.fast && !decl.value.includes(opts.fast)) return;

							decl.value = decl.value.replace(pattern, callback);
						});

						this.markDirty();

						return this;
					}

					every(condition) {
						return this.nodes.every(condition);
					}

					some(condition) {
						return this.nodes.some(condition);
					}

					index(child) {
						if (typeof child === 'number') return child;
						if (child.proxyOf) child = child.proxyOf;
						return this.proxyOf.nodes.indexOf(child);
					}

					get first() {
						if (!this.proxyOf.nodes) return undefined;
						return this.proxyOf.nodes[0];
					}

					get last() {
						if (!this.proxyOf.nodes) return undefined;
						return this.proxyOf.nodes[this.proxyOf.nodes.length - 1];
					}

					normalize(nodes, sample) {
						if (typeof nodes === 'string') {
							nodes = cleanSource(parse(nodes).nodes);
						} else if (Array.isArray(nodes)) {
							nodes = nodes.slice(0);
							for (let i of nodes) {
								if (i.parent) i.parent.removeChild(i, 'ignore');
							}
						} else if (nodes.type === 'root') {
							nodes = nodes.nodes.slice(0);
							for (let i of nodes) {
								if (i.parent) i.parent.removeChild(i, 'ignore');
							}
						} else if (nodes.type) {
							nodes = [nodes];
						} else if (nodes.prop) {
							if (typeof nodes.value === 'undefined') {
								throw new Error('Value field is missed in node creation');
							} else if (typeof nodes.value !== 'string') {
								nodes.value = String(nodes.value);
							}
							nodes = [new Declaration(nodes)];
						} else if (nodes.selector) {
							nodes = [new Rule(nodes)];
						} else if (nodes.name) {
							nodes = [new AtRule(nodes)];
						} else if (nodes.text) {
							nodes = [new Comment(nodes)];
						} else {
							throw new Error('Unknown node type in node creation');
						}

						let processed = nodes.map(i => {
							// istanbul ignore next
							if (typeof i.markDirty !== 'function') rebuild(i);
							i = i.proxyOf;
							if (i.parent) i.parent.removeChild(i);
							if (i[isClean]) markDirtyUp(i);
							if (typeof i.raws.before === 'undefined') {
								if (sample && typeof sample.raws.before !== 'undefined') {
									i.raws.before = sample.raws.before.replace(/\S/g, '');
								}
							}
							i.parent = this;
							return i;
						});

						return processed;
					}

					getProxyProcessor() {
						return {
							set(node, prop, value) {
								if (node[prop] === value) return true;
								node[prop] = value;
								if (prop === 'name' || prop === 'params' || prop === 'selector') {
									node.markDirty();
								}
								return true;
							},

							get(node, prop) {
								if (prop === 'proxyOf') {
									return node;
								} else if (!node[prop]) {
									return node[prop];
								} else if (prop === 'each' || (typeof prop === 'string' && prop.startsWith('walk'))) {
									return (...args) => {
										return node[prop](
											...args.map(i => {
												if (typeof i === 'function') {
													return (child, index) => i(child.toProxy(), index);
												} else {
													return i;
												}
											}),
										);
									};
								} else if (prop === 'every' || prop === 'some') {
									return cb => {
										return node[prop]((child, ...other) => cb(child.toProxy(), ...other));
									};
								} else if (prop === 'root') {
									return () => node.root().toProxy();
								} else if (prop === 'nodes') {
									return node.nodes.map(i => i.toProxy());
								} else if (prop === 'first' || prop === 'last') {
									return node[prop].toProxy();
								} else {
									return node[prop];
								}
							},
						};
					}

					getIterator() {
						if (!this.lastEach) this.lastEach = 0;
						if (!this.indexes) this.indexes = {};

						this.lastEach += 1;
						let iterator = this.lastEach;
						this.indexes[iterator] = 0;

						return iterator;
					}
				}

				Container.registerParse = dependant => {
					parse = dependant;
				};

				Container.registerRule = dependant => {
					Rule = dependant;
				};

				Container.registerAtRule = dependant => {
					AtRule = dependant;
				};

				module.exports = Container;
				Container.default = Container;
			},
			{ './comment': 22, './declaration': 25, './node': 31, './symbols': 42 },
		],
		24: [
			function (require, module, exports) {
				'use strict';

				let { red, bold, gray, options: colorette } = require('colorette');

				let terminalHighlight = require('./terminal-highlight');

				class CssSyntaxError extends Error {
					constructor(message, line, column, source, file, plugin) {
						super(message);
						this.name = 'CssSyntaxError';
						this.reason = message;

						if (file) {
							this.file = file;
						}
						if (source) {
							this.source = source;
						}
						if (plugin) {
							this.plugin = plugin;
						}
						if (typeof line !== 'undefined' && typeof column !== 'undefined') {
							this.line = line;
							this.column = column;
						}

						this.setMessage();

						if (Error.captureStackTrace) {
							Error.captureStackTrace(this, CssSyntaxError);
						}
					}

					setMessage() {
						this.message = this.plugin ? this.plugin + ': ' : '';
						this.message += this.file ? this.file : '<css input>';
						if (typeof this.line !== 'undefined') {
							this.message += ':' + this.line + ':' + this.column;
						}
						this.message += ': ' + this.reason;
					}

					showSourceCode(color) {
						if (!this.source) return '';

						let css = this.source;
						if (color == null) color = colorette.enabled;
						if (terminalHighlight) {
							if (color) css = terminalHighlight(css);
						}

						let lines = css.split(/\r?\n/);
						let start = Math.max(this.line - 3, 0);
						let end = Math.min(this.line + 2, lines.length);

						let maxWidth = String(end).length;

						let mark, aside;
						if (color) {
							mark = text => bold(red(text));
							aside = text => gray(text);
						} else {
							mark = aside = str => str;
						}

						return lines
							.slice(start, end)
							.map((line, index) => {
								let number = start + 1 + index;
								let gutter = ' ' + (' ' + number).slice(-maxWidth) + ' | ';
								if (number === this.line) {
									let spacing =
										aside(gutter.replace(/\d/g, ' ')) +
										line.slice(0, this.column - 1).replace(/[^\t]/g, ' ');
									return mark('>') + aside(gutter) + line + '\n ' + spacing + mark('^');
								}
								return ' ' + aside(gutter) + line;
							})
							.join('\n');
					}

					toString() {
						let code = this.showSourceCode();
						if (code) {
							code = '\n\n' + code + '\n';
						}
						return this.name + ': ' + this.message + code;
					}
				}

				module.exports = CssSyntaxError;
				CssSyntaxError.default = CssSyntaxError;
			},
			{ './terminal-highlight': 2, colorette: 2 },
		],
		25: [
			function (require, module, exports) {
				'use strict';

				let Node = require('./node');

				class Declaration extends Node {
					constructor(defaults) {
						if (defaults && typeof defaults.value !== 'undefined' && typeof defaults.value !== 'string') {
							defaults = { ...defaults, value: String(defaults.value) };
						}
						super(defaults);
						this.type = 'decl';
					}

					get variable() {
						return this.prop.startsWith('--') || this.prop[0] === '$';
					}
				}

				module.exports = Declaration;
				Declaration.default = Declaration;
			},
			{ './node': 31 },
		],
		26: [
			function (require, module, exports) {
				'use strict';

				let Declaration = require('./declaration');
				let PreviousMap = require('./previous-map');
				let Comment = require('./comment');
				let AtRule = require('./at-rule');
				let Input = require('./input');
				let Root = require('./root');
				let Rule = require('./rule');

				function fromJSON(json, inputs) {
					if (Array.isArray(json)) return json.map(n => fromJSON(n));

					let { inputs: ownInputs, ...defaults } = json;
					if (ownInputs) {
						inputs = [];
						for (let input of ownInputs) {
							let inputHydrated = { ...input, __proto__: Input.prototype };
							if (inputHydrated.map) {
								inputHydrated.map = {
									...inputHydrated.map,
									__proto__: PreviousMap.prototype,
								};
							}
							inputs.push(inputHydrated);
						}
					}
					if (defaults.nodes) {
						defaults.nodes = json.nodes.map(n => fromJSON(n, inputs));
					}
					if (defaults.source) {
						let { inputId, ...source } = defaults.source;
						defaults.source = source;
						if (inputId != null) {
							defaults.source.input = inputs[inputId];
						}
					}
					if (defaults.type === 'root') {
						return new Root(defaults);
					} else if (defaults.type === 'decl') {
						return new Declaration(defaults);
					} else if (defaults.type === 'rule') {
						return new Rule(defaults);
					} else if (defaults.type === 'comment') {
						return new Comment(defaults);
					} else if (defaults.type === 'atrule') {
						return new AtRule(defaults);
					} else {
						throw new Error('Unknown node type: ' + json.type);
					}
				}

				module.exports = fromJSON;
				fromJSON.default = fromJSON;
			},
			{
				'./at-rule': 21,
				'./comment': 22,
				'./declaration': 25,
				'./input': 27,
				'./previous-map': 35,
				'./root': 38,
				'./rule': 39,
			},
		],
		27: [
			function (require, module, exports) {
				'use strict';

				let { fileURLToPath, pathToFileURL } = require('url');
				let { resolve, isAbsolute } = require('path');
				let { nanoid } = require('nanoid/non-secure');

				let terminalHighlight = require('./terminal-highlight');
				let CssSyntaxError = require('./css-syntax-error');
				let PreviousMap = require('./previous-map');

				let fromOffsetCache = Symbol('fromOffset cache');

				class Input {
					constructor(css, opts = {}) {
						if (css === null || typeof css === 'undefined' || (typeof css === 'object' && !css.toString)) {
							throw new Error(`PostCSS received ${css} instead of CSS string`);
						}

						this.css = css.toString();

						if (this.css[0] === '\uFEFF' || this.css[0] === '\uFFFE') {
							this.hasBOM = true;
							this.css = this.css.slice(1);
						} else {
							this.hasBOM = false;
						}

						if (opts.from) {
							if (/^\w+:\/\//.test(opts.from) || isAbsolute(opts.from)) {
								this.file = opts.from;
							} else {
								this.file = resolve(opts.from);
							}
						}

						let map = new PreviousMap(this.css, opts);
						if (map.text) {
							this.map = map;
							let file = map.consumer().file;
							if (!this.file && file) this.file = this.mapResolve(file);
						}

						if (!this.file) {
							this.id = '<input css ' + nanoid(6) + '>';
						}
						if (this.map) this.map.file = this.from;
					}

					fromOffset(offset) {
						let lastLine, lineToIndex;
						if (!this[fromOffsetCache]) {
							let lines = this.css.split('\n');
							lineToIndex = new Array(lines.length);
							let prevIndex = 0;

							for (let i = 0, l = lines.length; i < l; i++) {
								lineToIndex[i] = prevIndex;
								prevIndex += lines[i].length + 1;
							}

							this[fromOffsetCache] = lineToIndex;
						} else {
							lineToIndex = this[fromOffsetCache];
						}
						lastLine = lineToIndex[lineToIndex.length - 1];

						let min = 0;
						if (offset >= lastLine) {
							min = lineToIndex.length - 1;
						} else {
							let max = lineToIndex.length - 2;
							let mid;
							while (min < max) {
								mid = min + ((max - min) >> 1);
								if (offset < lineToIndex[mid]) {
									max = mid - 1;
								} else if (offset >= lineToIndex[mid + 1]) {
									min = mid + 1;
								} else {
									min = mid;
									break;
								}
							}
						}
						return {
							line: min + 1,
							col: offset - lineToIndex[min] + 1,
						};
					}

					error(message, line, column, opts = {}) {
						let result;
						if (!column) {
							let pos = this.fromOffset(line);
							line = pos.line;
							column = pos.col;
						}
						let origin = this.origin(line, column);
						if (origin) {
							result = new CssSyntaxError(
								message,
								origin.line,
								origin.column,
								origin.source,
								origin.file,
								opts.plugin,
							);
						} else {
							result = new CssSyntaxError(message, line, column, this.css, this.file, opts.plugin);
						}

						result.input = { line, column, source: this.css };
						if (this.file) {
							result.input.url = pathToFileURL(this.file).toString();
							result.input.file = this.file;
						}

						return result;
					}

					origin(line, column) {
						if (!this.map) return false;
						let consumer = this.map.consumer();

						let from = consumer.originalPositionFor({ line, column });
						if (!from.source) return false;

						let fromUrl;

						if (isAbsolute(from.source)) {
							fromUrl = pathToFileURL(from.source);
						} else {
							fromUrl = new URL(
								from.source,
								this.map.consumer().sourceRoot || pathToFileURL(this.map.mapFile),
							);
						}

						let result = {
							url: fromUrl.toString(),
							line: from.line,
							column: from.column,
						};

						if (fromUrl.protocol === 'file:') {
							result.file = fileURLToPath(fromUrl);
						}

						let source = consumer.sourceContentFor(from.source);
						if (source) result.source = source;

						return result;
					}

					mapResolve(file) {
						if (/^\w+:\/\//.test(file)) {
							return file;
						}
						return resolve(this.map.consumer().sourceRoot || this.map.root || '.', file);
					}

					get from() {
						return this.file || this.id;
					}

					toJSON() {
						let json = {};
						for (let name of ['hasBOM', 'css', 'file', 'id']) {
							if (this[name] != null) {
								json[name] = this[name];
							}
						}
						if (this.map) {
							json.map = { ...this.map };
							if (json.map.consumerCache) {
								json.map.consumerCache = undefined;
							}
						}
						return json;
					}
				}

				module.exports = Input;
				Input.default = Input;

				if (terminalHighlight && terminalHighlight.registerInput) {
					terminalHighlight.registerInput(Input);
				}
			},
			{
				'./css-syntax-error': 24,
				'./previous-map': 35,
				'./terminal-highlight': 2,
				'nanoid/non-secure': 14,
				path: 5,
				url: 11,
			},
		],
		28: [
			function (require, module, exports) {
				(function (process) {
					(function () {
						'use strict';

						let MapGenerator = require('./map-generator');
						let { isClean } = require('./symbols');
						let stringify = require('./stringify');
						let warnOnce = require('./warn-once');
						let Result = require('./result');
						let parse = require('./parse');
						let Root = require('./root');

						const TYPE_TO_CLASS_NAME = {
							root: 'Root',
							atrule: 'AtRule',
							rule: 'Rule',
							decl: 'Declaration',
							comment: 'Comment',
						};

						const PLUGIN_PROPS = {
							postcssPlugin: true,
							prepare: true,
							Once: true,
							Root: true,
							Declaration: true,
							Rule: true,
							AtRule: true,
							Comment: true,
							DeclarationExit: true,
							RuleExit: true,
							AtRuleExit: true,
							CommentExit: true,
							RootExit: true,
							OnceExit: true,
						};

						const NOT_VISITORS = {
							postcssPlugin: true,
							prepare: true,
							Once: true,
						};

						const CHILDREN = 0;

						function isPromise(obj) {
							return typeof obj === 'object' && typeof obj.then === 'function';
						}

						function getEvents(node) {
							let key = false;
							let type = TYPE_TO_CLASS_NAME[node.type];
							if (node.type === 'decl') {
								key = node.prop.toLowerCase();
							} else if (node.type === 'atrule') {
								key = node.name.toLowerCase();
							}

							if (key && node.append) {
								return [type, type + '-' + key, CHILDREN, type + 'Exit', type + 'Exit-' + key];
							} else if (key) {
								return [type, type + '-' + key, type + 'Exit', type + 'Exit-' + key];
							} else if (node.append) {
								return [type, CHILDREN, type + 'Exit'];
							} else {
								return [type, type + 'Exit'];
							}
						}

						function toStack(node) {
							let events;
							if (node.type === 'root') {
								events = ['Root', CHILDREN, 'RootExit'];
							} else {
								events = getEvents(node);
							}

							return {
								node,
								events,
								eventIndex: 0,
								visitors: [],
								visitorIndex: 0,
								iterator: 0,
							};
						}

						function cleanMarks(node) {
							node[isClean] = false;
							if (node.nodes) node.nodes.forEach(i => cleanMarks(i));
							return node;
						}

						let postcss = {};

						class LazyResult {
							constructor(processor, css, opts) {
								this.stringified = false;
								this.processed = false;

								let root;
								if (typeof css === 'object' && css !== null && css.type === 'root') {
									root = cleanMarks(css);
								} else if (css instanceof LazyResult || css instanceof Result) {
									root = cleanMarks(css.root);
									if (css.map) {
										if (typeof opts.map === 'undefined') opts.map = {};
										if (!opts.map.inline) opts.map.inline = false;
										opts.map.prev = css.map;
									}
								} else {
									let parser = parse;
									if (opts.syntax) parser = opts.syntax.parse;
									if (opts.parser) parser = opts.parser;
									if (parser.parse) parser = parser.parse;

									try {
										root = parser(css, opts);
									} catch (error) {
										this.processed = true;
										this.error = error;
									}
								}

								this.result = new Result(processor, root, opts);
								this.helpers = { ...postcss, result: this.result, postcss };
								this.plugins = this.processor.plugins.map(plugin => {
									if (typeof plugin === 'object' && plugin.prepare) {
										return { ...plugin, ...plugin.prepare(this.result) };
									} else {
										return plugin;
									}
								});
							}

							get [Symbol.toStringTag]() {
								return 'LazyResult';
							}

							get processor() {
								return this.result.processor;
							}

							get opts() {
								return this.result.opts;
							}

							get css() {
								return this.stringify().css;
							}

							get content() {
								return this.stringify().content;
							}

							get map() {
								return this.stringify().map;
							}

							get root() {
								return this.sync().root;
							}

							get messages() {
								return this.sync().messages;
							}

							warnings() {
								return this.sync().warnings();
							}

							toString() {
								return this.css;
							}

							then(onFulfilled, onRejected) {
								if (process.env.NODE_ENV !== 'production') {
									if (!('from' in this.opts)) {
										warnOnce(
											'Without `from` option PostCSS could generate wrong source map ' +
												'and will not find Browserslist config. Set it to CSS file path ' +
												'or to `undefined` to prevent this warning.',
										);
									}
								}
								return this.async().then(onFulfilled, onRejected);
							}

							catch(onRejected) {
								return this.async().catch(onRejected);
							}

							finally(onFinally) {
								return this.async().then(onFinally, onFinally);
							}

							async() {
								if (this.error) return Promise.reject(this.error);
								if (this.processed) return Promise.resolve(this.result);
								if (!this.processing) {
									this.processing = this.runAsync();
								}
								return this.processing;
							}

							sync() {
								if (this.error) throw this.error;
								if (this.processed) return this.result;
								this.processed = true;

								if (this.processing) {
									throw this.getAsyncError();
								}

								for (let plugin of this.plugins) {
									let promise = this.runOnRoot(plugin);
									if (isPromise(promise)) {
										throw this.getAsyncError();
									}
								}

								this.prepareVisitors();
								if (this.hasListener) {
									let root = this.result.root;
									while (!root[isClean]) {
										root[isClean] = true;
										this.walkSync(root);
									}
									if (this.listeners.OnceExit) {
										this.visitSync(this.listeners.OnceExit, root);
									}
								}

								return this.result;
							}

							stringify() {
								if (this.error) throw this.error;
								if (this.stringified) return this.result;
								this.stringified = true;

								this.sync();

								let opts = this.result.opts;
								let str = stringify;
								if (opts.syntax) str = opts.syntax.stringify;
								if (opts.stringifier) str = opts.stringifier;
								if (str.stringify) str = str.stringify;

								let map = new MapGenerator(str, this.result.root, this.result.opts);
								let data = map.generate();
								this.result.css = data[0];
								this.result.map = data[1];

								return this.result;
							}

							walkSync(node) {
								node[isClean] = true;
								let events = getEvents(node);
								for (let event of events) {
									if (event === CHILDREN) {
										if (node.nodes) {
											node.each(child => {
												if (!child[isClean]) this.walkSync(child);
											});
										}
									} else {
										let visitors = this.listeners[event];
										if (visitors) {
											if (this.visitSync(visitors, node.toProxy())) return;
										}
									}
								}
							}

							visitSync(visitors, node) {
								for (let [plugin, visitor] of visitors) {
									this.result.lastPlugin = plugin;
									let promise;
									try {
										promise = visitor(node, this.helpers);
									} catch (e) {
										throw this.handleError(e, node.proxyOf);
									}
									if (node.type !== 'root' && !node.parent) return true;
									if (isPromise(promise)) {
										throw this.getAsyncError();
									}
								}
							}

							runOnRoot(plugin) {
								this.result.lastPlugin = plugin;
								try {
									if (typeof plugin === 'object' && plugin.Once) {
										return plugin.Once(this.result.root, this.helpers);
									} else if (typeof plugin === 'function') {
										return plugin(this.result.root, this.result);
									}
								} catch (error) {
									throw this.handleError(error);
								}
							}

							getAsyncError() {
								throw new Error('Use process(css).then(cb) to work with async plugins');
							}

							handleError(error, node) {
								let plugin = this.result.lastPlugin;
								try {
									if (node) node.addToError(error);
									this.error = error;
									if (error.name === 'CssSyntaxError' && !error.plugin) {
										error.plugin = plugin.postcssPlugin;
										error.setMessage();
									} else if (plugin.postcssVersion) {
										if (process.env.NODE_ENV !== 'production') {
											let pluginName = plugin.postcssPlugin;
											let pluginVer = plugin.postcssVersion;
											let runtimeVer = this.result.processor.version;
											let a = pluginVer.split('.');
											let b = runtimeVer.split('.');

											if (a[0] !== b[0] || parseInt(a[1]) > parseInt(b[1])) {
												console.error(
													'Unknown error from PostCSS plugin. Your current PostCSS ' +
														'version is ' +
														runtimeVer +
														', but ' +
														pluginName +
														' uses ' +
														pluginVer +
														'. Perhaps this is the source of the error below.',
												);
											}
										}
									}
								} catch (err) {
									// istanbul ignore next
									if (console && console.error) console.error(err);
								}
								return error;
							}

							async runAsync() {
								this.plugin = 0;
								for (let i = 0; i < this.plugins.length; i++) {
									let plugin = this.plugins[i];
									let promise = this.runOnRoot(plugin);
									if (isPromise(promise)) {
										try {
											await promise;
										} catch (error) {
											throw this.handleError(error);
										}
									}
								}

								this.prepareVisitors();
								if (this.hasListener) {
									let root = this.result.root;
									while (!root[isClean]) {
										root[isClean] = true;
										let stack = [toStack(root)];
										while (stack.length > 0) {
											let promise = this.visitTick(stack);
											if (isPromise(promise)) {
												try {
													await promise;
												} catch (e) {
													let node = stack[stack.length - 1].node;
													throw this.handleError(e, node);
												}
											}
										}
									}

									if (this.listeners.OnceExit) {
										for (let [plugin, visitor] of this.listeners.OnceExit) {
											this.result.lastPlugin = plugin;
											try {
												await visitor(root, this.helpers);
											} catch (e) {
												throw this.handleError(e);
											}
										}
									}
								}

								this.processed = true;
								return this.stringify();
							}

							prepareVisitors() {
								this.listeners = {};
								let add = (plugin, type, cb) => {
									if (!this.listeners[type]) this.listeners[type] = [];
									this.listeners[type].push([plugin, cb]);
								};
								for (let plugin of this.plugins) {
									if (typeof plugin === 'object') {
										for (let event in plugin) {
											if (!PLUGIN_PROPS[event] && /^[A-Z]/.test(event)) {
												throw new Error(
													`Unknown event ${event} in ${plugin.postcssPlugin}. ` +
														`Try to update PostCSS (${this.processor.version} now).`,
												);
											}
											if (!NOT_VISITORS[event]) {
												if (typeof plugin[event] === 'object') {
													for (let filter in plugin[event]) {
														if (filter === '*') {
															add(plugin, event, plugin[event][filter]);
														} else {
															add(
																plugin,
																event + '-' + filter.toLowerCase(),
																plugin[event][filter],
															);
														}
													}
												} else if (typeof plugin[event] === 'function') {
													add(plugin, event, plugin[event]);
												}
											}
										}
									}
								}
								this.hasListener = Object.keys(this.listeners).length > 0;
							}

							visitTick(stack) {
								let visit = stack[stack.length - 1];
								let { node, visitors } = visit;

								if (node.type !== 'root' && !node.parent) {
									stack.pop();
									return;
								}

								if (visitors.length > 0 && visit.visitorIndex < visitors.length) {
									let [plugin, visitor] = visitors[visit.visitorIndex];
									visit.visitorIndex += 1;
									if (visit.visitorIndex === visitors.length) {
										visit.visitors = [];
										visit.visitorIndex = 0;
									}
									this.result.lastPlugin = plugin;
									try {
										return visitor(node.toProxy(), this.helpers);
									} catch (e) {
										throw this.handleError(e, node);
									}
								}

								if (visit.iterator !== 0) {
									let iterator = visit.iterator;
									let child;
									while ((child = node.nodes[node.indexes[iterator]])) {
										node.indexes[iterator] += 1;
										if (!child[isClean]) {
											child[isClean] = true;
											stack.push(toStack(child));
											return;
										}
									}
									visit.iterator = 0;
									delete node.indexes[iterator];
								}

								let events = visit.events;
								while (visit.eventIndex < events.length) {
									let event = events[visit.eventIndex];
									visit.eventIndex += 1;
									if (event === CHILDREN) {
										if (node.nodes && node.nodes.length) {
											node[isClean] = true;
											visit.iterator = node.getIterator();
										}
										return;
									} else if (this.listeners[event]) {
										visit.visitors = this.listeners[event];
										return;
									}
								}
								stack.pop();
							}
						}

						LazyResult.registerPostcss = dependant => {
							postcss = dependant;
						};

						module.exports = LazyResult;
						LazyResult.default = LazyResult;

						Root.registerLazyResult(LazyResult);
					}.call(this));
				}.call(this, require('_process')));
			},
			{
				'./map-generator': 30,
				'./parse': 32,
				'./result': 37,
				'./root': 38,
				'./stringify': 41,
				'./symbols': 42,
				'./warn-once': 44,
				_process: 6,
			},
		],
		29: [
			function (require, module, exports) {
				'use strict';

				let list = {
					split(string, separators, last) {
						let array = [];
						let current = '';
						let split = false;

						let func = 0;
						let quote = false;
						let escape = false;

						for (let letter of string) {
							if (quote) {
								if (escape) {
									escape = false;
								} else if (letter === '\\') {
									escape = true;
								} else if (letter === quote) {
									quote = false;
								}
							} else if (letter === '"' || letter === "'") {
								quote = letter;
							} else if (letter === '(') {
								func += 1;
							} else if (letter === ')') {
								if (func > 0) func -= 1;
							} else if (func === 0) {
								if (separators.includes(letter)) split = true;
							}

							if (split) {
								if (current !== '') array.push(current.trim());
								current = '';
								split = false;
							} else {
								current += letter;
							}
						}

						if (last || current !== '') array.push(current.trim());
						return array;
					},

					space(string) {
						let spaces = [' ', '\n', '\t'];
						return list.split(string, spaces);
					},

					comma(string) {
						return list.split(string, [','], true);
					},
				};

				module.exports = list;
				list.default = list;
			},
			{},
		],
		30: [
			function (require, module, exports) {
				(function (Buffer) {
					(function () {
						'use strict';

						let { dirname, resolve, relative, sep } = require('path');
						let { pathToFileURL } = require('url');
						let mozilla = require('source-map');

						class MapGenerator {
							constructor(stringify, root, opts) {
								this.stringify = stringify;
								this.mapOpts = opts.map || {};
								this.root = root;
								this.opts = opts;
							}

							isMap() {
								if (typeof this.opts.map !== 'undefined') {
									return !!this.opts.map;
								}
								return this.previous().length > 0;
							}

							previous() {
								if (!this.previousMaps) {
									this.previousMaps = [];
									this.root.walk(node => {
										if (node.source && node.source.input.map) {
											let map = node.source.input.map;
											if (!this.previousMaps.includes(map)) {
												this.previousMaps.push(map);
											}
										}
									});
								}

								return this.previousMaps;
							}

							isInline() {
								if (typeof this.mapOpts.inline !== 'undefined') {
									return this.mapOpts.inline;
								}

								let annotation = this.mapOpts.annotation;
								if (typeof annotation !== 'undefined' && annotation !== true) {
									return false;
								}

								if (this.previous().length) {
									return this.previous().some(i => i.inline);
								}
								return true;
							}

							isSourcesContent() {
								if (typeof this.mapOpts.sourcesContent !== 'undefined') {
									return this.mapOpts.sourcesContent;
								}
								if (this.previous().length) {
									return this.previous().some(i => i.withContent());
								}
								return true;
							}

							clearAnnotation() {
								if (this.mapOpts.annotation === false) return;

								let node;
								for (let i = this.root.nodes.length - 1; i >= 0; i--) {
									node = this.root.nodes[i];
									if (node.type !== 'comment') continue;
									if (node.text.indexOf('# sourceMappingURL=') === 0) {
										this.root.removeChild(i);
									}
								}
							}

							setSourcesContent() {
								let already = {};
								this.root.walk(node => {
									if (node.source) {
										let from = node.source.input.from;
										if (from && !already[from]) {
											already[from] = true;
											this.map.setSourceContent(
												this.toUrl(this.path(from)),
												node.source.input.css,
											);
										}
									}
								});
							}

							applyPrevMaps() {
								for (let prev of this.previous()) {
									let from = this.toUrl(this.path(prev.file));
									let root = prev.root || dirname(prev.file);
									let map;

									if (this.mapOpts.sourcesContent === false) {
										map = new mozilla.SourceMapConsumer(prev.text);
										if (map.sourcesContent) {
											map.sourcesContent = map.sourcesContent.map(() => null);
										}
									} else {
										map = prev.consumer();
									}

									this.map.applySourceMap(map, from, this.toUrl(this.path(root)));
								}
							}

							isAnnotation() {
								if (this.isInline()) {
									return true;
								}
								if (typeof this.mapOpts.annotation !== 'undefined') {
									return this.mapOpts.annotation;
								}
								if (this.previous().length) {
									return this.previous().some(i => i.annotation);
								}
								return true;
							}

							toBase64(str) {
								if (Buffer) {
									return Buffer.from(str).toString('base64');
								} else {
									// istanbul ignore next
									return window.btoa(unescape(encodeURIComponent(str)));
								}
							}

							addAnnotation() {
								let content;

								if (this.isInline()) {
									content = 'data:application/json;base64,' + this.toBase64(this.map.toString());
								} else if (typeof this.mapOpts.annotation === 'string') {
									content = this.mapOpts.annotation;
								} else if (typeof this.mapOpts.annotation === 'function') {
									content = this.mapOpts.annotation(this.opts.to, this.root);
								} else {
									content = this.outputFile() + '.map';
								}

								let eol = '\n';
								if (this.css.includes('\r\n')) eol = '\r\n';

								this.css += eol + '/*# sourceMappingURL=' + content + ' */';
							}

							outputFile() {
								if (this.opts.to) {
									return this.path(this.opts.to);
								}
								if (this.opts.from) {
									return this.path(this.opts.from);
								}
								return 'to.css';
							}

							generateMap() {
								this.generateString();
								if (this.isSourcesContent()) this.setSourcesContent();
								if (this.previous().length > 0) this.applyPrevMaps();
								if (this.isAnnotation()) this.addAnnotation();

								if (this.isInline()) {
									return [this.css];
								}
								return [this.css, this.map];
							}

							path(file) {
								if (file.indexOf('<') === 0) return file;
								if (/^\w+:\/\//.test(file)) return file;
								if (this.mapOpts.absolute) return file;

								let from = this.opts.to ? dirname(this.opts.to) : '.';

								if (typeof this.mapOpts.annotation === 'string') {
									from = dirname(resolve(from, this.mapOpts.annotation));
								}

								file = relative(from, file);
								return file;
							}

							toUrl(path) {
								if (sep === '\\') {
									// istanbul ignore next
									path = path.replace(/\\/g, '/');
								}
								return encodeURI(path).replace(/[#?]/g, encodeURIComponent);
							}

							sourcePath(node) {
								if (this.mapOpts.from) {
									return this.toUrl(this.mapOpts.from);
								} else if (this.mapOpts.absolute) {
									return pathToFileURL(node.source.input.from).toString();
								} else {
									return this.toUrl(this.path(node.source.input.from));
								}
							}

							generateString() {
								this.css = '';
								this.map = new mozilla.SourceMapGenerator({ file: this.outputFile() });

								let line = 1;
								let column = 1;

								let lines, last;
								this.stringify(this.root, (str, node, type) => {
									this.css += str;

									if (node && type !== 'end') {
										if (node.source && node.source.start) {
											this.map.addMapping({
												source: this.sourcePath(node),
												generated: { line, column: column - 1 },
												original: {
													line: node.source.start.line,
													column: node.source.start.column - 1,
												},
											});
										} else {
											this.map.addMapping({
												source: '<no source>',
												original: { line: 1, column: 0 },
												generated: { line, column: column - 1 },
											});
										}
									}

									lines = str.match(/\n/g);
									if (lines) {
										line += lines.length;
										last = str.lastIndexOf('\n');
										column = str.length - last;
									} else {
										column += str.length;
									}

									if (node && type !== 'start') {
										let p = node.parent || { raws: {} };
										if (node.type !== 'decl' || node !== p.last || p.raws.semicolon) {
											if (node.source && node.source.end) {
												this.map.addMapping({
													source: this.sourcePath(node),
													generated: { line, column: column - 2 },
													original: {
														line: node.source.end.line,
														column: node.source.end.column - 1,
													},
												});
											} else {
												this.map.addMapping({
													source: '<no source>',
													original: { line: 1, column: 0 },
													generated: { line, column: column - 1 },
												});
											}
										}
									}
								});
							}

							generate() {
								this.clearAnnotation();

								if (this.isMap()) {
									return this.generateMap();
								}

								let result = '';
								this.stringify(this.root, i => {
									result += i;
								});
								return [result];
							}
						}

						module.exports = MapGenerator;
					}.call(this));
				}.call(this, require('buffer').Buffer));
			},
			{ buffer: 3, path: 5, 'source-map': 56, url: 11 },
		],
		31: [
			function (require, module, exports) {
				'use strict';

				let CssSyntaxError = require('./css-syntax-error');
				let Stringifier = require('./stringifier');
				let { isClean } = require('./symbols');
				let stringify = require('./stringify');

				function cloneNode(obj, parent) {
					let cloned = new obj.constructor();

					for (let i in obj) {
						if (!Object.prototype.hasOwnProperty.call(obj, i)) {
							// istanbul ignore next
							continue;
						}
						if (i === 'proxyCache') continue;
						let value = obj[i];
						let type = typeof value;

						if (i === 'parent' && type === 'object') {
							if (parent) cloned[i] = parent;
						} else if (i === 'source') {
							cloned[i] = value;
						} else if (Array.isArray(value)) {
							cloned[i] = value.map(j => cloneNode(j, cloned));
						} else {
							if (type === 'object' && value !== null) value = cloneNode(value);
							cloned[i] = value;
						}
					}

					return cloned;
				}

				class Node {
					constructor(defaults = {}) {
						this.raws = {};
						this[isClean] = false;

						for (let name in defaults) {
							if (name === 'nodes') {
								this.nodes = [];
								for (let node of defaults[name]) {
									if (typeof node.clone === 'function') {
										this.append(node.clone());
									} else {
										this.append(node);
									}
								}
							} else {
								this[name] = defaults[name];
							}
						}
					}

					error(message, opts = {}) {
						if (this.source) {
							let pos = this.positionBy(opts);
							return this.source.input.error(message, pos.line, pos.column, opts);
						}
						return new CssSyntaxError(message);
					}

					warn(result, text, opts) {
						let data = { node: this };
						for (let i in opts) data[i] = opts[i];
						return result.warn(text, data);
					}

					remove() {
						if (this.parent) {
							this.parent.removeChild(this);
						}
						this.parent = undefined;
						return this;
					}

					toString(stringifier = stringify) {
						if (stringifier.stringify) stringifier = stringifier.stringify;
						let result = '';
						stringifier(this, i => {
							result += i;
						});
						return result;
					}

					clone(overrides = {}) {
						let cloned = cloneNode(this);
						for (let name in overrides) {
							cloned[name] = overrides[name];
						}
						return cloned;
					}

					cloneBefore(overrides = {}) {
						let cloned = this.clone(overrides);
						this.parent.insertBefore(this, cloned);
						return cloned;
					}

					cloneAfter(overrides = {}) {
						let cloned = this.clone(overrides);
						this.parent.insertAfter(this, cloned);
						return cloned;
					}

					replaceWith(...nodes) {
						if (this.parent) {
							let bookmark = this;
							let foundSelf = false;
							for (let node of nodes) {
								if (node === this) {
									foundSelf = true;
								} else if (foundSelf) {
									this.parent.insertAfter(bookmark, node);
									bookmark = node;
								} else {
									this.parent.insertBefore(bookmark, node);
								}
							}

							if (!foundSelf) {
								this.remove();
							}
						}

						return this;
					}

					next() {
						if (!this.parent) return undefined;
						let index = this.parent.index(this);
						return this.parent.nodes[index + 1];
					}

					prev() {
						if (!this.parent) return undefined;
						let index = this.parent.index(this);
						return this.parent.nodes[index - 1];
					}

					before(add) {
						this.parent.insertBefore(this, add);
						return this;
					}

					after(add) {
						this.parent.insertAfter(this, add);
						return this;
					}

					root() {
						let result = this;
						while (result.parent) result = result.parent;
						return result;
					}

					raw(prop, defaultType) {
						let str = new Stringifier();
						return str.raw(this, prop, defaultType);
					}

					cleanRaws(keepBetween) {
						delete this.raws.before;
						delete this.raws.after;
						if (!keepBetween) delete this.raws.between;
					}

					toJSON(_, inputs) {
						let fixed = {};
						let emitInputs = inputs == null;
						inputs = inputs || new Map();
						let inputsNextIndex = 0;

						for (let name in this) {
							if (!Object.prototype.hasOwnProperty.call(this, name)) {
								// istanbul ignore next
								continue;
							}
							if (name === 'parent') continue;
							let value = this[name];

							if (Array.isArray(value)) {
								fixed[name] = value.map(i => {
									if (typeof i === 'object' && i.toJSON) {
										return i.toJSON(null, inputs);
									} else {
										return i;
									}
								});
							} else if (typeof value === 'object' && value.toJSON) {
								fixed[name] = value.toJSON(null, inputs);
							} else if (name === 'source') {
								let inputId = inputs.get(value.input);
								if (inputId == null) {
									inputId = inputsNextIndex;
									inputs.set(value.input, inputsNextIndex);
									inputsNextIndex++;
								}
								fixed[name] = {
									inputId,
									start: value.start,
									end: value.end,
								};
							} else {
								fixed[name] = value;
							}
						}

						if (emitInputs) {
							fixed.inputs = [...inputs.keys()].map(input => input.toJSON());
						}

						return fixed;
					}

					positionInside(index) {
						let string = this.toString();
						let column = this.source.start.column;
						let line = this.source.start.line;

						for (let i = 0; i < index; i++) {
							if (string[i] === '\n') {
								column = 1;
								line += 1;
							} else {
								column += 1;
							}
						}

						return { line, column };
					}

					positionBy(opts) {
						let pos = this.source.start;
						if (opts.index) {
							pos = this.positionInside(opts.index);
						} else if (opts.word) {
							let index = this.toString().indexOf(opts.word);
							if (index !== -1) pos = this.positionInside(index);
						}
						return pos;
					}

					getProxyProcessor() {
						return {
							set(node, prop, value) {
								if (node[prop] === value) return true;
								node[prop] = value;
								if (
									prop === 'prop' ||
									prop === 'value' ||
									prop === 'name' ||
									prop === 'params' ||
									prop === 'important' ||
									prop === 'text'
								) {
									node.markDirty();
								}
								return true;
							},

							get(node, prop) {
								if (prop === 'proxyOf') {
									return node;
								} else if (prop === 'root') {
									return () => node.root().toProxy();
								} else {
									return node[prop];
								}
							},
						};
					}

					toProxy() {
						if (!this.proxyCache) {
							this.proxyCache = new Proxy(this, this.getProxyProcessor());
						}
						return this.proxyCache;
					}

					addToError(error) {
						error.postcssNode = this;
						if (error.stack && this.source && /\n\s{4}at /.test(error.stack)) {
							let s = this.source;
							error.stack = error.stack.replace(
								/\n\s{4}at /,
								`$&${s.input.from}:${s.start.line}:${s.start.column}$&`,
							);
						}
						return error;
					}

					markDirty() {
						if (this[isClean]) {
							this[isClean] = false;
							let next = this;
							while ((next = next.parent)) {
								next[isClean] = false;
							}
						}
					}

					get proxyOf() {
						return this;
					}
				}

				module.exports = Node;
				Node.default = Node;
			},
			{ './css-syntax-error': 24, './stringifier': 40, './stringify': 41, './symbols': 42 },
		],
		32: [
			function (require, module, exports) {
				(function (process) {
					(function () {
						'use strict';

						let Container = require('./container');
						let Parser = require('./parser');
						let Input = require('./input');

						function parse(css, opts) {
							let input = new Input(css, opts);
							let parser = new Parser(input);
							try {
								parser.parse();
							} catch (e) {
								if (process.env.NODE_ENV !== 'production') {
									if (e.name === 'CssSyntaxError' && opts && opts.from) {
										if (/\.scss$/i.test(opts.from)) {
											e.message +=
												'\nYou tried to parse SCSS with ' +
												'the standard CSS parser; ' +
												'try again with the postcss-scss parser';
										} else if (/\.sass/i.test(opts.from)) {
											e.message +=
												'\nYou tried to parse Sass with ' +
												'the standard CSS parser; ' +
												'try again with the postcss-sass parser';
										} else if (/\.less$/i.test(opts.from)) {
											e.message +=
												'\nYou tried to parse Less with ' +
												'the standard CSS parser; ' +
												'try again with the postcss-less parser';
										}
									}
								}
								throw e;
							}

							return parser.root;
						}

						module.exports = parse;
						parse.default = parse;

						Container.registerParse(parse);
					}.call(this));
				}.call(this, require('_process')));
			},
			{ './container': 23, './input': 27, './parser': 33, _process: 6 },
		],
		33: [
			function (require, module, exports) {
				'use strict';

				let Declaration = require('./declaration');
				let tokenizer = require('./tokenize');
				let Comment = require('./comment');
				let AtRule = require('./at-rule');
				let Root = require('./root');
				let Rule = require('./rule');

				class Parser {
					constructor(input) {
						this.input = input;

						this.root = new Root();
						this.current = this.root;
						this.spaces = '';
						this.semicolon = false;
						this.customProperty = false;

						this.createTokenizer();
						this.root.source = { input, start: { offset: 0, line: 1, column: 1 } };
					}

					createTokenizer() {
						this.tokenizer = tokenizer(this.input);
					}

					parse() {
						let token;
						while (!this.tokenizer.endOfFile()) {
							token = this.tokenizer.nextToken();

							switch (token[0]) {
								case 'space':
									this.spaces += token[1];
									break;

								case ';':
									this.freeSemicolon(token);
									break;

								case '}':
									this.end(token);
									break;

								case 'comment':
									this.comment(token);
									break;

								case 'at-word':
									this.atrule(token);
									break;

								case '{':
									this.emptyRule(token);
									break;

								default:
									this.other(token);
									break;
							}
						}
						this.endFile();
					}

					comment(token) {
						let node = new Comment();
						this.init(node, token[2]);
						node.source.end = this.getPosition(token[3] || token[2]);

						let text = token[1].slice(2, -2);
						if (/^\s*$/.test(text)) {
							node.text = '';
							node.raws.left = text;
							node.raws.right = '';
						} else {
							let match = text.match(/^(\s*)([^]*\S)(\s*)$/);
							node.text = match[2];
							node.raws.left = match[1];
							node.raws.right = match[3];
						}
					}

					emptyRule(token) {
						let node = new Rule();
						this.init(node, token[2]);
						node.selector = '';
						node.raws.between = '';
						this.current = node;
					}

					other(start) {
						let end = false;
						let type = null;
						let colon = false;
						let bracket = null;
						let brackets = [];
						let customProperty = start[1].startsWith('--');

						let tokens = [];
						let token = start;
						while (token) {
							type = token[0];
							tokens.push(token);

							if (type === '(' || type === '[') {
								if (!bracket) bracket = token;
								brackets.push(type === '(' ? ')' : ']');
							} else if (customProperty && colon && type === '{') {
								if (!bracket) bracket = token;
								brackets.push('}');
							} else if (brackets.length === 0) {
								if (type === ';') {
									if (colon) {
										this.decl(tokens, customProperty);
										return;
									} else {
										break;
									}
								} else if (type === '{') {
									this.rule(tokens);
									return;
								} else if (type === '}') {
									this.tokenizer.back(tokens.pop());
									end = true;
									break;
								} else if (type === ':') {
									colon = true;
								}
							} else if (type === brackets[brackets.length - 1]) {
								brackets.pop();
								if (brackets.length === 0) bracket = null;
							}

							token = this.tokenizer.nextToken();
						}

						if (this.tokenizer.endOfFile()) end = true;
						if (brackets.length > 0) this.unclosedBracket(bracket);

						if (end && colon) {
							while (tokens.length) {
								token = tokens[tokens.length - 1][0];
								if (token !== 'space' && token !== 'comment') break;
								this.tokenizer.back(tokens.pop());
							}
							this.decl(tokens, customProperty);
						} else {
							this.unknownWord(tokens);
						}
					}

					rule(tokens) {
						tokens.pop();

						let node = new Rule();
						this.init(node, tokens[0][2]);

						node.raws.between = this.spacesAndCommentsFromEnd(tokens);
						this.raw(node, 'selector', tokens);
						this.current = node;
					}

					decl(tokens, customProperty) {
						let node = new Declaration();
						this.init(node, tokens[0][2]);

						let last = tokens[tokens.length - 1];
						if (last[0] === ';') {
							this.semicolon = true;
							tokens.pop();
						}
						node.source.end = this.getPosition(last[3] || last[2]);

						while (tokens[0][0] !== 'word') {
							if (tokens.length === 1) this.unknownWord(tokens);
							node.raws.before += tokens.shift()[1];
						}
						node.source.start = this.getPosition(tokens[0][2]);

						node.prop = '';
						while (tokens.length) {
							let type = tokens[0][0];
							if (type === ':' || type === 'space' || type === 'comment') {
								break;
							}
							node.prop += tokens.shift()[1];
						}

						node.raws.between = '';

						let token;
						while (tokens.length) {
							token = tokens.shift();

							if (token[0] === ':') {
								node.raws.between += token[1];
								break;
							} else {
								if (token[0] === 'word' && /\w/.test(token[1])) {
									this.unknownWord([token]);
								}
								node.raws.between += token[1];
							}
						}

						if (node.prop[0] === '_' || node.prop[0] === '*') {
							node.raws.before += node.prop[0];
							node.prop = node.prop.slice(1);
						}
						let firstSpaces = this.spacesAndCommentsFromStart(tokens);
						this.precheckMissedSemicolon(tokens);

						for (let i = tokens.length - 1; i >= 0; i--) {
							token = tokens[i];
							if (token[1].toLowerCase() === '!important') {
								node.important = true;
								let string = this.stringFrom(tokens, i);
								string = this.spacesFromEnd(tokens) + string;
								if (string !== ' !important') node.raws.important = string;
								break;
							} else if (token[1].toLowerCase() === 'important') {
								let cache = tokens.slice(0);
								let str = '';
								for (let j = i; j > 0; j--) {
									let type = cache[j][0];
									if (str.trim().indexOf('!') === 0 && type !== 'space') {
										break;
									}
									str = cache.pop()[1] + str;
								}
								if (str.trim().indexOf('!') === 0) {
									node.important = true;
									node.raws.important = str;
									tokens = cache;
								}
							}

							if (token[0] !== 'space' && token[0] !== 'comment') {
								break;
							}
						}

						let hasWord = tokens.some(i => i[0] !== 'space' && i[0] !== 'comment');
						this.raw(node, 'value', tokens);
						if (hasWord) {
							node.raws.between += firstSpaces;
						} else {
							node.value = firstSpaces + node.value;
						}

						if (node.value.includes(':') && !customProperty) {
							this.checkMissedSemicolon(tokens);
						}
					}

					atrule(token) {
						let node = new AtRule();
						node.name = token[1].slice(1);
						if (node.name === '') {
							this.unnamedAtrule(node, token);
						}
						this.init(node, token[2]);

						let type;
						let prev;
						let shift;
						let last = false;
						let open = false;
						let params = [];
						let brackets = [];

						while (!this.tokenizer.endOfFile()) {
							token = this.tokenizer.nextToken();
							type = token[0];

							if (type === '(' || type === '[') {
								brackets.push(type === '(' ? ')' : ']');
							} else if (type === '{' && brackets.length > 0) {
								brackets.push('}');
							} else if (type === brackets[brackets.length - 1]) {
								brackets.pop();
							}

							if (brackets.length === 0) {
								if (type === ';') {
									node.source.end = this.getPosition(token[2]);
									this.semicolon = true;
									break;
								} else if (type === '{') {
									open = true;
									break;
								} else if (type === '}') {
									if (params.length > 0) {
										shift = params.length - 1;
										prev = params[shift];
										while (prev && prev[0] === 'space') {
											prev = params[--shift];
										}
										if (prev) {
											node.source.end = this.getPosition(prev[3] || prev[2]);
										}
									}
									this.end(token);
									break;
								} else {
									params.push(token);
								}
							} else {
								params.push(token);
							}

							if (this.tokenizer.endOfFile()) {
								last = true;
								break;
							}
						}

						node.raws.between = this.spacesAndCommentsFromEnd(params);
						if (params.length) {
							node.raws.afterName = this.spacesAndCommentsFromStart(params);
							this.raw(node, 'params', params);
							if (last) {
								token = params[params.length - 1];
								node.source.end = this.getPosition(token[3] || token[2]);
								this.spaces = node.raws.between;
								node.raws.between = '';
							}
						} else {
							node.raws.afterName = '';
							node.params = '';
						}

						if (open) {
							node.nodes = [];
							this.current = node;
						}
					}

					end(token) {
						if (this.current.nodes && this.current.nodes.length) {
							this.current.raws.semicolon = this.semicolon;
						}
						this.semicolon = false;

						this.current.raws.after = (this.current.raws.after || '') + this.spaces;
						this.spaces = '';

						if (this.current.parent) {
							this.current.source.end = this.getPosition(token[2]);
							this.current = this.current.parent;
						} else {
							this.unexpectedClose(token);
						}
					}

					endFile() {
						if (this.current.parent) this.unclosedBlock();
						if (this.current.nodes && this.current.nodes.length) {
							this.current.raws.semicolon = this.semicolon;
						}
						this.current.raws.after = (this.current.raws.after || '') + this.spaces;
					}

					freeSemicolon(token) {
						this.spaces += token[1];
						if (this.current.nodes) {
							let prev = this.current.nodes[this.current.nodes.length - 1];
							if (prev && prev.type === 'rule' && !prev.raws.ownSemicolon) {
								prev.raws.ownSemicolon = this.spaces;
								this.spaces = '';
							}
						}
					}

					// Helpers

					getPosition(offset) {
						let pos = this.input.fromOffset(offset);
						return {
							offset,
							line: pos.line,
							column: pos.col,
						};
					}

					init(node, offset) {
						this.current.push(node);
						node.source = {
							start: this.getPosition(offset),
							input: this.input,
						};
						node.raws.before = this.spaces;
						this.spaces = '';
						if (node.type !== 'comment') this.semicolon = false;
					}

					raw(node, prop, tokens) {
						let token, type;
						let length = tokens.length;
						let value = '';
						let clean = true;
						let next, prev;
						let pattern = /^([#.|])?(\w)+/i;

						for (let i = 0; i < length; i += 1) {
							token = tokens[i];
							type = token[0];

							if (type === 'comment' && node.type === 'rule') {
								prev = tokens[i - 1];
								next = tokens[i + 1];

								if (
									prev[0] !== 'space' &&
									next[0] !== 'space' &&
									pattern.test(prev[1]) &&
									pattern.test(next[1])
								) {
									value += token[1];
								} else {
									clean = false;
								}

								continue;
							}

							if (type === 'comment' || (type === 'space' && i === length - 1)) {
								clean = false;
							} else {
								value += token[1];
							}
						}
						if (!clean) {
							let raw = tokens.reduce((all, i) => all + i[1], '');
							node.raws[prop] = { value, raw };
						}
						node[prop] = value;
					}

					spacesAndCommentsFromEnd(tokens) {
						let lastTokenType;
						let spaces = '';
						while (tokens.length) {
							lastTokenType = tokens[tokens.length - 1][0];
							if (lastTokenType !== 'space' && lastTokenType !== 'comment') break;
							spaces = tokens.pop()[1] + spaces;
						}
						return spaces;
					}

					spacesAndCommentsFromStart(tokens) {
						let next;
						let spaces = '';
						while (tokens.length) {
							next = tokens[0][0];
							if (next !== 'space' && next !== 'comment') break;
							spaces += tokens.shift()[1];
						}
						return spaces;
					}

					spacesFromEnd(tokens) {
						let lastTokenType;
						let spaces = '';
						while (tokens.length) {
							lastTokenType = tokens[tokens.length - 1][0];
							if (lastTokenType !== 'space') break;
							spaces = tokens.pop()[1] + spaces;
						}
						return spaces;
					}

					stringFrom(tokens, from) {
						let result = '';
						for (let i = from; i < tokens.length; i++) {
							result += tokens[i][1];
						}
						tokens.splice(from, tokens.length - from);
						return result;
					}

					colon(tokens) {
						let brackets = 0;
						let token, type, prev;
						for (let [i, element] of tokens.entries()) {
							token = element;
							type = token[0];

							if (type === '(') {
								brackets += 1;
							}
							if (type === ')') {
								brackets -= 1;
							}
							if (brackets === 0 && type === ':') {
								if (!prev) {
									this.doubleColon(token);
								} else if (prev[0] === 'word' && prev[1] === 'progid') {
									continue;
								} else {
									return i;
								}
							}

							prev = token;
						}
						return false;
					}

					// Errors

					unclosedBracket(bracket) {
						throw this.input.error('Unclosed bracket', bracket[2]);
					}

					unknownWord(tokens) {
						throw this.input.error('Unknown word', tokens[0][2]);
					}

					unexpectedClose(token) {
						throw this.input.error('Unexpected }', token[2]);
					}

					unclosedBlock() {
						let pos = this.current.source.start;
						throw this.input.error('Unclosed block', pos.line, pos.column);
					}

					doubleColon(token) {
						throw this.input.error('Double colon', token[2]);
					}

					unnamedAtrule(node, token) {
						throw this.input.error('At-rule without name', token[2]);
					}

					precheckMissedSemicolon(/* tokens */) {
						// Hook for Safe Parser
					}

					checkMissedSemicolon(tokens) {
						let colon = this.colon(tokens);
						if (colon === false) return;

						let founded = 0;
						let token;
						for (let j = colon - 1; j >= 0; j--) {
							token = tokens[j];
							if (token[0] !== 'space') {
								founded += 1;
								if (founded === 2) break;
							}
						}
						throw this.input.error('Missed semicolon', token[2]);
					}
				}

				module.exports = Parser;
			},
			{ './at-rule': 21, './comment': 22, './declaration': 25, './root': 38, './rule': 39, './tokenize': 43 },
		],
		34: [
			function (require, module, exports) {
				(function (process) {
					(function () {
						'use strict';

						let CssSyntaxError = require('./css-syntax-error');
						let Declaration = require('./declaration');
						let LazyResult = require('./lazy-result');
						let Container = require('./container');
						let Processor = require('./processor');
						let stringify = require('./stringify');
						let fromJSON = require('./fromJSON');
						let Warning = require('./warning');
						let Comment = require('./comment');
						let AtRule = require('./at-rule');
						let Result = require('./result.js');
						let Input = require('./input');
						let parse = require('./parse');
						let list = require('./list');
						let Rule = require('./rule');
						let Root = require('./root');
						let Node = require('./node');

						function postcss(...plugins) {
							if (plugins.length === 1 && Array.isArray(plugins[0])) {
								plugins = plugins[0];
							}
							return new Processor(plugins);
						}

						postcss.plugin = function plugin(name, initializer) {
							if (console && console.warn) {
								console.warn(
									name +
										': postcss.plugin was deprecated. Migration guide:\n' +
										'https://evilmartians.com/chronicles/postcss-8-plugin-migration',
								);
								if (process.env.LANG && process.env.LANG.startsWith('cn')) {
									// istanbul ignore next
									console.warn(
										name +
											': 里面 postcss.plugin 被弃用. 迁移指南:\n' +
											'https://www.w3ctech.com/topic/2226',
									);
								}
							}
							function creator(...args) {
								let transformer = initializer(...args);
								transformer.postcssPlugin = name;
								transformer.postcssVersion = new Processor().version;
								return transformer;
							}

							let cache;
							Object.defineProperty(creator, 'postcss', {
								get() {
									if (!cache) cache = creator();
									return cache;
								},
							});

							creator.process = function (css, processOpts, pluginOpts) {
								return postcss([creator(pluginOpts)]).process(css, processOpts);
							};

							return creator;
						};

						postcss.stringify = stringify;
						postcss.parse = parse;
						postcss.fromJSON = fromJSON;
						postcss.list = list;

						postcss.comment = defaults => new Comment(defaults);
						postcss.atRule = defaults => new AtRule(defaults);
						postcss.decl = defaults => new Declaration(defaults);
						postcss.rule = defaults => new Rule(defaults);
						postcss.root = defaults => new Root(defaults);

						postcss.CssSyntaxError = CssSyntaxError;
						postcss.Declaration = Declaration;
						postcss.Container = Container;
						postcss.Comment = Comment;
						postcss.Warning = Warning;
						postcss.AtRule = AtRule;
						postcss.Result = Result;
						postcss.Input = Input;
						postcss.Rule = Rule;
						postcss.Root = Root;
						postcss.Node = Node;

						LazyResult.registerPostcss(postcss);

						module.exports = postcss;
						postcss.default = postcss;
					}.call(this));
				}.call(this, require('_process')));
			},
			{
				'./at-rule': 21,
				'./comment': 22,
				'./container': 23,
				'./css-syntax-error': 24,
				'./declaration': 25,
				'./fromJSON': 26,
				'./input': 27,
				'./lazy-result': 28,
				'./list': 29,
				'./node': 31,
				'./parse': 32,
				'./processor': 36,
				'./result.js': 37,
				'./root': 38,
				'./rule': 39,
				'./stringify': 41,
				'./warning': 45,
				_process: 6,
			},
		],
		35: [
			function (require, module, exports) {
				(function (Buffer) {
					(function () {
						'use strict';

						let { existsSync, readFileSync } = require('fs');
						let { dirname, join } = require('path');
						let mozilla = require('source-map');

						function fromBase64(str) {
							if (Buffer) {
								return Buffer.from(str, 'base64').toString();
							} else {
								// istanbul ignore next
								return window.atob(str);
							}
						}

						class PreviousMap {
							constructor(css, opts) {
								if (opts.map === false) return;
								this.loadAnnotation(css);
								this.inline = this.startWith(this.annotation, 'data:');

								let prev = opts.map ? opts.map.prev : undefined;
								let text = this.loadMap(opts.from, prev);
								if (!this.mapFile && opts.from) {
									this.mapFile = opts.from;
								}
								if (this.mapFile) this.root = dirname(this.mapFile);
								if (text) this.text = text;
							}

							consumer() {
								if (!this.consumerCache) {
									this.consumerCache = new mozilla.SourceMapConsumer(this.text);
								}
								return this.consumerCache;
							}

							withContent() {
								return !!(this.consumer().sourcesContent && this.consumer().sourcesContent.length > 0);
							}

							startWith(string, start) {
								if (!string) return false;
								return string.substr(0, start.length) === start;
							}

							getAnnotationURL(sourceMapString) {
								return sourceMapString.match(/\/\*\s*# sourceMappingURL=(.*)\s*\*\//)[1].trim();
							}

							loadAnnotation(css) {
								let annotations = css.match(/\/\*\s*# sourceMappingURL=.*\s*\*\//gm);

								if (annotations && annotations.length > 0) {
									// Locate the last sourceMappingURL to avoid picking up
									// sourceMappingURLs from comments, strings, etc.
									let lastAnnotation = annotations[annotations.length - 1];
									if (lastAnnotation) {
										this.annotation = this.getAnnotationURL(lastAnnotation);
									}
								}
							}

							decodeInline(text) {
								let baseCharsetUri = /^data:application\/json;charset=utf-?8;base64,/;
								let baseUri = /^data:application\/json;base64,/;
								let charsetUri = /^data:application\/json;charset=utf-?8,/;
								let uri = /^data:application\/json,/;

								if (charsetUri.test(text) || uri.test(text)) {
									return decodeURIComponent(text.substr(RegExp.lastMatch.length));
								}

								if (baseCharsetUri.test(text) || baseUri.test(text)) {
									return fromBase64(text.substr(RegExp.lastMatch.length));
								}

								let encoding = text.match(/data:application\/json;([^,]+),/)[1];
								throw new Error('Unsupported source map encoding ' + encoding);
							}

							loadFile(path) {
								this.root = dirname(path);
								if (existsSync(path)) {
									this.mapFile = path;
									return readFileSync(path, 'utf-8').toString().trim();
								}
							}

							loadMap(file, prev) {
								if (prev === false) return false;

								if (prev) {
									if (typeof prev === 'string') {
										return prev;
									} else if (typeof prev === 'function') {
										let prevPath = prev(file);
										if (prevPath) {
											let map = this.loadFile(prevPath);
											if (!map) {
												throw new Error(
													'Unable to load previous source map: ' + prevPath.toString(),
												);
											}
											return map;
										}
									} else if (prev instanceof mozilla.SourceMapConsumer) {
										return mozilla.SourceMapGenerator.fromSourceMap(prev).toString();
									} else if (prev instanceof mozilla.SourceMapGenerator) {
										return prev.toString();
									} else if (this.isMap(prev)) {
										return JSON.stringify(prev);
									} else {
										throw new Error('Unsupported previous source map format: ' + prev.toString());
									}
								} else if (this.inline) {
									return this.decodeInline(this.annotation);
								} else if (this.annotation) {
									let map = this.annotation;
									if (file) map = join(dirname(file), map);
									return this.loadFile(map);
								}
							}

							isMap(map) {
								if (typeof map !== 'object') return false;
								return (
									typeof map.mappings === 'string' ||
									typeof map._mappings === 'string' ||
									Array.isArray(map.sections)
								);
							}
						}

						module.exports = PreviousMap;
						PreviousMap.default = PreviousMap;
					}.call(this));
				}.call(this, require('buffer').Buffer));
			},
			{ buffer: 3, fs: 2, path: 5, 'source-map': 56 },
		],
		36: [
			function (require, module, exports) {
				(function (process) {
					(function () {
						'use strict';

						let LazyResult = require('./lazy-result');
						let Root = require('./root');

						class Processor {
							constructor(plugins = []) {
								this.version = '8.2.4';
								this.plugins = this.normalize(plugins);
							}

							use(plugin) {
								this.plugins = this.plugins.concat(this.normalize([plugin]));
								return this;
							}

							process(css, opts = {}) {
								if (
									this.plugins.length === 0 &&
									opts.parser === opts.stringifier &&
									!opts.hideNothingWarning
								) {
									if (process.env.NODE_ENV !== 'production') {
										if (typeof console !== 'undefined' && console.warn) {
											console.warn(
												'You did not set any plugins, parser, or stringifier. ' +
													'Right now, PostCSS does nothing. Pick plugins for your case ' +
													'on https://www.postcss.parts/ and use them in postcss.config.js.',
											);
										}
									}
								}
								return new LazyResult(this, css, opts);
							}

							normalize(plugins) {
								let normalized = [];
								for (let i of plugins) {
									if (i.postcss === true) {
										i = i();
									} else if (i.postcss) {
										i = i.postcss;
									}

									if (typeof i === 'object' && Array.isArray(i.plugins)) {
										normalized = normalized.concat(i.plugins);
									} else if (typeof i === 'object' && i.postcssPlugin) {
										normalized.push(i);
									} else if (typeof i === 'function') {
										normalized.push(i);
									} else if (typeof i === 'object' && (i.parse || i.stringify)) {
										if (process.env.NODE_ENV !== 'production') {
											throw new Error(
												'PostCSS syntaxes cannot be used as plugins. Instead, please use ' +
													'one of the syntax/parser/stringifier options as outlined ' +
													'in your PostCSS runner documentation.',
											);
										}
									} else {
										throw new Error(i + ' is not a PostCSS plugin');
									}
								}
								return normalized;
							}
						}

						module.exports = Processor;
						Processor.default = Processor;

						Root.registerProcessor(Processor);
					}.call(this));
				}.call(this, require('_process')));
			},
			{ './lazy-result': 28, './root': 38, _process: 6 },
		],
		37: [
			function (require, module, exports) {
				'use strict';

				let Warning = require('./warning');

				class Result {
					constructor(processor, root, opts) {
						this.processor = processor;
						this.messages = [];
						this.root = root;
						this.opts = opts;
						this.css = undefined;
						this.map = undefined;
					}

					toString() {
						return this.css;
					}

					warn(text, opts = {}) {
						if (!opts.plugin) {
							if (this.lastPlugin && this.lastPlugin.postcssPlugin) {
								opts.plugin = this.lastPlugin.postcssPlugin;
							}
						}

						let warning = new Warning(text, opts);
						this.messages.push(warning);

						return warning;
					}

					warnings() {
						return this.messages.filter(i => i.type === 'warning');
					}

					get content() {
						return this.css;
					}
				}

				module.exports = Result;
				Result.default = Result;
			},
			{ './warning': 45 },
		],
		38: [
			function (require, module, exports) {
				'use strict';

				let Container = require('./container');

				let LazyResult, Processor;

				class Root extends Container {
					constructor(defaults) {
						super(defaults);
						this.type = 'root';
						if (!this.nodes) this.nodes = [];
					}

					removeChild(child, ignore) {
						let index = this.index(child);

						if (!ignore && index === 0 && this.nodes.length > 1) {
							this.nodes[1].raws.before = this.nodes[index].raws.before;
						}

						return super.removeChild(child);
					}

					normalize(child, sample, type) {
						let nodes = super.normalize(child);

						if (sample) {
							if (type === 'prepend') {
								if (this.nodes.length > 1) {
									sample.raws.before = this.nodes[1].raws.before;
								} else {
									delete sample.raws.before;
								}
							} else if (this.first !== sample) {
								for (let node of nodes) {
									node.raws.before = sample.raws.before;
								}
							}
						}

						return nodes;
					}

					toResult(opts = {}) {
						let lazy = new LazyResult(new Processor(), this, opts);
						return lazy.stringify();
					}
				}

				Root.registerLazyResult = dependant => {
					LazyResult = dependant;
				};

				Root.registerProcessor = dependant => {
					Processor = dependant;
				};

				module.exports = Root;
				Root.default = Root;
			},
			{ './container': 23 },
		],
		39: [
			function (require, module, exports) {
				'use strict';

				let Container = require('./container');
				let list = require('./list');

				class Rule extends Container {
					constructor(defaults) {
						super(defaults);
						this.type = 'rule';
						if (!this.nodes) this.nodes = [];
					}

					get selectors() {
						return list.comma(this.selector);
					}

					set selectors(values) {
						let match = this.selector ? this.selector.match(/,\s*/) : null;
						let sep = match ? match[0] : ',' + this.raw('between', 'beforeOpen');
						this.selector = values.join(sep);
					}
				}

				module.exports = Rule;
				Rule.default = Rule;

				Container.registerRule(Rule);
			},
			{ './container': 23, './list': 29 },
		],
		40: [
			function (require, module, exports) {
				'use strict';

				const DEFAULT_RAW = {
					colon: ': ',
					indent: '    ',
					beforeDecl: '\n',
					beforeRule: '\n',
					beforeOpen: ' ',
					beforeClose: '\n',
					beforeComment: '\n',
					after: '\n',
					emptyBody: '',
					commentLeft: ' ',
					commentRight: ' ',
					semicolon: false,
				};

				function capitalize(str) {
					return str[0].toUpperCase() + str.slice(1);
				}

				class Stringifier {
					constructor(builder) {
						this.builder = builder;
					}

					stringify(node, semicolon) {
						/* istanbul ignore if */
						if (!this[node.type]) {
							throw new Error(
								'Unknown AST node type ' +
									node.type +
									'. ' +
									'Maybe you need to change PostCSS stringifier.',
							);
						}
						this[node.type](node, semicolon);
					}

					root(node) {
						this.body(node);
						if (node.raws.after) this.builder(node.raws.after);
					}

					comment(node) {
						let left = this.raw(node, 'left', 'commentLeft');
						let right = this.raw(node, 'right', 'commentRight');
						this.builder('/*' + left + node.text + right + '*/', node);
					}

					decl(node, semicolon) {
						let between = this.raw(node, 'between', 'colon');
						let string = node.prop + between + this.rawValue(node, 'value');

						if (node.important) {
							string += node.raws.important || ' !important';
						}

						if (semicolon) string += ';';
						this.builder(string, node);
					}

					rule(node) {
						this.block(node, this.rawValue(node, 'selector'));
						if (node.raws.ownSemicolon) {
							this.builder(node.raws.ownSemicolon, node, 'end');
						}
					}

					atrule(node, semicolon) {
						let name = '@' + node.name;
						let params = node.params ? this.rawValue(node, 'params') : '';

						if (typeof node.raws.afterName !== 'undefined') {
							name += node.raws.afterName;
						} else if (params) {
							name += ' ';
						}

						if (node.nodes) {
							this.block(node, name + params);
						} else {
							let end = (node.raws.between || '') + (semicolon ? ';' : '');
							this.builder(name + params + end, node);
						}
					}

					body(node) {
						let last = node.nodes.length - 1;
						while (last > 0) {
							if (node.nodes[last].type !== 'comment') break;
							last -= 1;
						}

						let semicolon = this.raw(node, 'semicolon');
						for (let i = 0; i < node.nodes.length; i++) {
							let child = node.nodes[i];
							let before = this.raw(child, 'before');
							if (before) this.builder(before);
							this.stringify(child, last !== i || semicolon);
						}
					}

					block(node, start) {
						let between = this.raw(node, 'between', 'beforeOpen');
						this.builder(start + between + '{', node, 'start');

						let after;
						if (node.nodes && node.nodes.length) {
							this.body(node);
							after = this.raw(node, 'after');
						} else {
							after = this.raw(node, 'after', 'emptyBody');
						}

						if (after) this.builder(after);
						this.builder('}', node, 'end');
					}

					raw(node, own, detect) {
						let value;
						if (!detect) detect = own;

						// Already had
						if (own) {
							value = node.raws[own];
							if (typeof value !== 'undefined') return value;
						}

						let parent = node.parent;

						// Hack for first rule in CSS
						if (detect === 'before') {
							if (!parent || (parent.type === 'root' && parent.first === node)) {
								return '';
							}
						}

						// Floating child without parent
						if (!parent) return DEFAULT_RAW[detect];

						// Detect style by other nodes
						let root = node.root();
						if (!root.rawCache) root.rawCache = {};
						if (typeof root.rawCache[detect] !== 'undefined') {
							return root.rawCache[detect];
						}

						if (detect === 'before' || detect === 'after') {
							return this.beforeAfter(node, detect);
						} else {
							let method = 'raw' + capitalize(detect);
							if (this[method]) {
								value = this[method](root, node);
							} else {
								root.walk(i => {
									value = i.raws[own];
									if (typeof value !== 'undefined') return false;
								});
							}
						}

						if (typeof value === 'undefined') value = DEFAULT_RAW[detect];

						root.rawCache[detect] = value;
						return value;
					}

					rawSemicolon(root) {
						let value;
						root.walk(i => {
							if (i.nodes && i.nodes.length && i.last.type === 'decl') {
								value = i.raws.semicolon;
								if (typeof value !== 'undefined') return false;
							}
						});
						return value;
					}

					rawEmptyBody(root) {
						let value;
						root.walk(i => {
							if (i.nodes && i.nodes.length === 0) {
								value = i.raws.after;
								if (typeof value !== 'undefined') return false;
							}
						});
						return value;
					}

					rawIndent(root) {
						if (root.raws.indent) return root.raws.indent;
						let value;
						root.walk(i => {
							let p = i.parent;
							if (p && p !== root && p.parent && p.parent === root) {
								if (typeof i.raws.before !== 'undefined') {
									let parts = i.raws.before.split('\n');
									value = parts[parts.length - 1];
									value = value.replace(/\S/g, '');
									return false;
								}
							}
						});
						return value;
					}

					rawBeforeComment(root, node) {
						let value;
						root.walkComments(i => {
							if (typeof i.raws.before !== 'undefined') {
								value = i.raws.before;
								if (value.includes('\n')) {
									value = value.replace(/[^\n]+$/, '');
								}
								return false;
							}
						});
						if (typeof value === 'undefined') {
							value = this.raw(node, null, 'beforeDecl');
						} else if (value) {
							value = value.replace(/\S/g, '');
						}
						return value;
					}

					rawBeforeDecl(root, node) {
						let value;
						root.walkDecls(i => {
							if (typeof i.raws.before !== 'undefined') {
								value = i.raws.before;
								if (value.includes('\n')) {
									value = value.replace(/[^\n]+$/, '');
								}
								return false;
							}
						});
						if (typeof value === 'undefined') {
							value = this.raw(node, null, 'beforeRule');
						} else if (value) {
							value = value.replace(/\S/g, '');
						}
						return value;
					}

					rawBeforeRule(root) {
						let value;
						root.walk(i => {
							if (i.nodes && (i.parent !== root || root.first !== i)) {
								if (typeof i.raws.before !== 'undefined') {
									value = i.raws.before;
									if (value.includes('\n')) {
										value = value.replace(/[^\n]+$/, '');
									}
									return false;
								}
							}
						});
						if (value) value = value.replace(/\S/g, '');
						return value;
					}

					rawBeforeClose(root) {
						let value;
						root.walk(i => {
							if (i.nodes && i.nodes.length > 0) {
								if (typeof i.raws.after !== 'undefined') {
									value = i.raws.after;
									if (value.includes('\n')) {
										value = value.replace(/[^\n]+$/, '');
									}
									return false;
								}
							}
						});
						if (value) value = value.replace(/\S/g, '');
						return value;
					}

					rawBeforeOpen(root) {
						let value;
						root.walk(i => {
							if (i.type !== 'decl') {
								value = i.raws.between;
								if (typeof value !== 'undefined') return false;
							}
						});
						return value;
					}

					rawColon(root) {
						let value;
						root.walkDecls(i => {
							if (typeof i.raws.between !== 'undefined') {
								value = i.raws.between.replace(/[^\s:]/g, '');
								return false;
							}
						});
						return value;
					}

					beforeAfter(node, detect) {
						let value;
						if (node.type === 'decl') {
							value = this.raw(node, null, 'beforeDecl');
						} else if (node.type === 'comment') {
							value = this.raw(node, null, 'beforeComment');
						} else if (detect === 'before') {
							value = this.raw(node, null, 'beforeRule');
						} else {
							value = this.raw(node, null, 'beforeClose');
						}

						let buf = node.parent;
						let depth = 0;
						while (buf && buf.type !== 'root') {
							depth += 1;
							buf = buf.parent;
						}

						if (value.includes('\n')) {
							let indent = this.raw(node, null, 'indent');
							if (indent.length) {
								for (let step = 0; step < depth; step++) value += indent;
							}
						}

						return value;
					}

					rawValue(node, prop) {
						let value = node[prop];
						let raw = node.raws[prop];
						if (raw && raw.value === value) {
							return raw.raw;
						}

						return value;
					}
				}

				module.exports = Stringifier;
			},
			{},
		],
		41: [
			function (require, module, exports) {
				'use strict';

				let Stringifier = require('./stringifier');

				function stringify(node, builder) {
					let str = new Stringifier(builder);
					str.stringify(node);
				}

				module.exports = stringify;
				stringify.default = stringify;
			},
			{ './stringifier': 40 },
		],
		42: [
			function (require, module, exports) {
				'use strict';

				module.exports.isClean = Symbol('isClean');
			},
			{},
		],
		43: [
			function (require, module, exports) {
				'use strict';

				const SINGLE_QUOTE = "'".charCodeAt(0);
				const DOUBLE_QUOTE = '"'.charCodeAt(0);
				const BACKSLASH = '\\'.charCodeAt(0);
				const SLASH = '/'.charCodeAt(0);
				const NEWLINE = '\n'.charCodeAt(0);
				const SPACE = ' '.charCodeAt(0);
				const FEED = '\f'.charCodeAt(0);
				const TAB = '\t'.charCodeAt(0);
				const CR = '\r'.charCodeAt(0);
				const OPEN_SQUARE = '['.charCodeAt(0);
				const CLOSE_SQUARE = ']'.charCodeAt(0);
				const OPEN_PARENTHESES = '('.charCodeAt(0);
				const CLOSE_PARENTHESES = ')'.charCodeAt(0);
				const OPEN_CURLY = '{'.charCodeAt(0);
				const CLOSE_CURLY = '}'.charCodeAt(0);
				const SEMICOLON = ';'.charCodeAt(0);
				const ASTERISK = '*'.charCodeAt(0);
				const COLON = ':'.charCodeAt(0);
				const AT = '@'.charCodeAt(0);

				const RE_AT_END = /[\t\n\f\r "#'()/;[\\\]{}]/g;
				const RE_WORD_END = /[\t\n\f\r !"#'():;@[\\\]{}]|\/(?=\*)/g;
				const RE_BAD_BRACKET = /.[\n"'(/\\]/;
				const RE_HEX_ESCAPE = /[\da-f]/i;

				module.exports = function tokenizer(input, options = {}) {
					let css = input.css.valueOf();
					let ignore = options.ignoreErrors;

					let code, next, quote, content, escape;
					let escaped, escapePos, prev, n, currentToken;

					let length = css.length;
					let pos = 0;
					let buffer = [];
					let returned = [];

					function position() {
						return pos;
					}

					function unclosed(what) {
						throw input.error('Unclosed ' + what, pos);
					}

					function endOfFile() {
						return returned.length === 0 && pos >= length;
					}

					function nextToken(opts) {
						if (returned.length) return returned.pop();
						if (pos >= length) return;

						let ignoreUnclosed = opts ? opts.ignoreUnclosed : false;

						code = css.charCodeAt(pos);

						switch (code) {
							case NEWLINE:
							case SPACE:
							case TAB:
							case CR:
							case FEED: {
								next = pos;
								do {
									next += 1;
									code = css.charCodeAt(next);
								} while (
									code === SPACE ||
									code === NEWLINE ||
									code === TAB ||
									code === CR ||
									code === FEED
								);

								currentToken = ['space', css.slice(pos, next)];
								pos = next - 1;
								break;
							}

							case OPEN_SQUARE:
							case CLOSE_SQUARE:
							case OPEN_CURLY:
							case CLOSE_CURLY:
							case COLON:
							case SEMICOLON:
							case CLOSE_PARENTHESES: {
								let controlChar = String.fromCharCode(code);
								currentToken = [controlChar, controlChar, pos];
								break;
							}

							case OPEN_PARENTHESES: {
								prev = buffer.length ? buffer.pop()[1] : '';
								n = css.charCodeAt(pos + 1);
								if (
									prev === 'url' &&
									n !== SINGLE_QUOTE &&
									n !== DOUBLE_QUOTE &&
									n !== SPACE &&
									n !== NEWLINE &&
									n !== TAB &&
									n !== FEED &&
									n !== CR
								) {
									next = pos;
									do {
										escaped = false;
										next = css.indexOf(')', next + 1);
										if (next === -1) {
											if (ignore || ignoreUnclosed) {
												next = pos;
												break;
											} else {
												unclosed('bracket');
											}
										}
										escapePos = next;
										while (css.charCodeAt(escapePos - 1) === BACKSLASH) {
											escapePos -= 1;
											escaped = !escaped;
										}
									} while (escaped);

									currentToken = ['brackets', css.slice(pos, next + 1), pos, next];

									pos = next;
								} else {
									next = css.indexOf(')', pos + 1);
									content = css.slice(pos, next + 1);

									if (next === -1 || RE_BAD_BRACKET.test(content)) {
										currentToken = ['(', '(', pos];
									} else {
										currentToken = ['brackets', content, pos, next];
										pos = next;
									}
								}

								break;
							}

							case SINGLE_QUOTE:
							case DOUBLE_QUOTE: {
								quote = code === SINGLE_QUOTE ? "'" : '"';
								next = pos;
								do {
									escaped = false;
									next = css.indexOf(quote, next + 1);
									if (next === -1) {
										if (ignore || ignoreUnclosed) {
											next = pos + 1;
											break;
										} else {
											unclosed('string');
										}
									}
									escapePos = next;
									while (css.charCodeAt(escapePos - 1) === BACKSLASH) {
										escapePos -= 1;
										escaped = !escaped;
									}
								} while (escaped);

								currentToken = ['string', css.slice(pos, next + 1), pos, next];
								pos = next;
								break;
							}

							case AT: {
								RE_AT_END.lastIndex = pos + 1;
								RE_AT_END.test(css);
								if (RE_AT_END.lastIndex === 0) {
									next = css.length - 1;
								} else {
									next = RE_AT_END.lastIndex - 2;
								}

								currentToken = ['at-word', css.slice(pos, next + 1), pos, next];

								pos = next;
								break;
							}

							case BACKSLASH: {
								next = pos;
								escape = true;
								while (css.charCodeAt(next + 1) === BACKSLASH) {
									next += 1;
									escape = !escape;
								}
								code = css.charCodeAt(next + 1);
								if (
									escape &&
									code !== SLASH &&
									code !== SPACE &&
									code !== NEWLINE &&
									code !== TAB &&
									code !== CR &&
									code !== FEED
								) {
									next += 1;
									if (RE_HEX_ESCAPE.test(css.charAt(next))) {
										while (RE_HEX_ESCAPE.test(css.charAt(next + 1))) {
											next += 1;
										}
										if (css.charCodeAt(next + 1) === SPACE) {
											next += 1;
										}
									}
								}

								currentToken = ['word', css.slice(pos, next + 1), pos, next];

								pos = next;
								break;
							}

							default: {
								if (code === SLASH && css.charCodeAt(pos + 1) === ASTERISK) {
									next = css.indexOf('*/', pos + 2) + 1;
									if (next === 0) {
										if (ignore || ignoreUnclosed) {
											next = css.length;
										} else {
											unclosed('comment');
										}
									}

									currentToken = ['comment', css.slice(pos, next + 1), pos, next];
									pos = next;
								} else {
									RE_WORD_END.lastIndex = pos + 1;
									RE_WORD_END.test(css);
									if (RE_WORD_END.lastIndex === 0) {
										next = css.length - 1;
									} else {
										next = RE_WORD_END.lastIndex - 2;
									}

									currentToken = ['word', css.slice(pos, next + 1), pos, next];
									buffer.push(currentToken);
									pos = next;
								}

								break;
							}
						}

						pos++;
						return currentToken;
					}

					function back(token) {
						returned.push(token);
					}

					return {
						back,
						nextToken,
						endOfFile,
						position,
					};
				};
			},
			{},
		],
		44: [
			function (require, module, exports) {
				'use strict';

				let printed = {};

				module.exports = function warnOnce(message) {
					if (printed[message]) return;
					printed[message] = true;

					if (typeof console !== 'undefined' && console.warn) {
						console.warn(message);
					}
				};
			},
			{},
		],
		45: [
			function (require, module, exports) {
				'use strict';

				class Warning {
					constructor(text, opts = {}) {
						this.type = 'warning';
						this.text = text;

						if (opts.node && opts.node.source) {
							let pos = opts.node.positionBy(opts);
							this.line = pos.line;
							this.column = pos.column;
						}

						for (let opt in opts) this[opt] = opts[opt];
					}

					toString() {
						if (this.node) {
							return this.node.error(this.text, {
								plugin: this.plugin,
								index: this.index,
								word: this.word,
							}).message;
						}

						if (this.plugin) {
							return this.plugin + ': ' + this.text;
						}

						return this.text;
					}
				}

				module.exports = Warning;
				Warning.default = Warning;
			},
			{},
		],
		46: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				var util = require('./util');
				var has = Object.prototype.hasOwnProperty;
				var hasNativeMap = typeof Map !== 'undefined';

				/**
				 * A data structure which is a combination of an array and a set. Adding a new
				 * member is O(1), testing for membership is O(1), and finding the index of an
				 * element is O(1). Removing elements from the set is not supported. Only
				 * strings are supported for membership.
				 */
				function ArraySet() {
					this._array = [];
					this._set = hasNativeMap ? new Map() : Object.create(null);
				}

				/**
				 * Static method for creating ArraySet instances from an existing array.
				 */
				ArraySet.fromArray = function ArraySet_fromArray(aArray, aAllowDuplicates) {
					var set = new ArraySet();
					for (var i = 0, len = aArray.length; i < len; i++) {
						set.add(aArray[i], aAllowDuplicates);
					}
					return set;
				};

				/**
				 * Return how many unique items are in this ArraySet. If duplicates have been
				 * added, than those do not count towards the size.
				 *
				 * @returns Number
				 */
				ArraySet.prototype.size = function ArraySet_size() {
					return hasNativeMap ? this._set.size : Object.getOwnPropertyNames(this._set).length;
				};

				/**
				 * Add the given string to this set.
				 *
				 * @param String aStr
				 */
				ArraySet.prototype.add = function ArraySet_add(aStr, aAllowDuplicates) {
					var sStr = hasNativeMap ? aStr : util.toSetString(aStr);
					var isDuplicate = hasNativeMap ? this.has(aStr) : has.call(this._set, sStr);
					var idx = this._array.length;
					if (!isDuplicate || aAllowDuplicates) {
						this._array.push(aStr);
					}
					if (!isDuplicate) {
						if (hasNativeMap) {
							this._set.set(aStr, idx);
						} else {
							this._set[sStr] = idx;
						}
					}
				};

				/**
				 * Is the given string a member of this set?
				 *
				 * @param String aStr
				 */
				ArraySet.prototype.has = function ArraySet_has(aStr) {
					if (hasNativeMap) {
						return this._set.has(aStr);
					} else {
						var sStr = util.toSetString(aStr);
						return has.call(this._set, sStr);
					}
				};

				/**
				 * What is the index of the given string in the array?
				 *
				 * @param String aStr
				 */
				ArraySet.prototype.indexOf = function ArraySet_indexOf(aStr) {
					if (hasNativeMap) {
						var idx = this._set.get(aStr);
						if (idx >= 0) {
							return idx;
						}
					} else {
						var sStr = util.toSetString(aStr);
						if (has.call(this._set, sStr)) {
							return this._set[sStr];
						}
					}

					throw new Error('"' + aStr + '" is not in the set.');
				};

				/**
				 * What is the element at the given index?
				 *
				 * @param Number aIdx
				 */
				ArraySet.prototype.at = function ArraySet_at(aIdx) {
					if (aIdx >= 0 && aIdx < this._array.length) {
						return this._array[aIdx];
					}
					throw new Error('No element indexed by ' + aIdx);
				};

				/**
				 * Returns the array representation of this set (which has the proper indices
				 * indicated by indexOf). Note that this is a copy of the internal array used
				 * for storing the members so that no one can mess with internal state.
				 */
				ArraySet.prototype.toArray = function ArraySet_toArray() {
					return this._array.slice();
				};

				exports.ArraySet = ArraySet;
			},
			{ './util': 55 },
		],
		47: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 *
				 * Based on the Base 64 VLQ implementation in Closure Compiler:
				 * https://code.google.com/p/closure-compiler/source/browse/trunk/src/com/google/debugging/sourcemap/Base64VLQ.java
				 *
				 * Copyright 2011 The Closure Compiler Authors. All rights reserved.
				 * Redistribution and use in source and binary forms, with or without
				 * modification, are permitted provided that the following conditions are
				 * met:
				 *
				 *  * Redistributions of source code must retain the above copyright
				 *    notice, this list of conditions and the following disclaimer.
				 *  * Redistributions in binary form must reproduce the above
				 *    copyright notice, this list of conditions and the following
				 *    disclaimer in the documentation and/or other materials provided
				 *    with the distribution.
				 *  * Neither the name of Google Inc. nor the names of its
				 *    contributors may be used to endorse or promote products derived
				 *    from this software without specific prior written permission.
				 *
				 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
				 * "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
				 * LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
				 * A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
				 * OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
				 * SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
				 * LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
				 * DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
				 * THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
				 * (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
				 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
				 */

				var base64 = require('./base64');

				// A single base 64 digit can contain 6 bits of data. For the base 64 variable
				// length quantities we use in the source map spec, the first bit is the sign,
				// the next four bits are the actual value, and the 6th bit is the
				// continuation bit. The continuation bit tells us whether there are more
				// digits in this value following this digit.
				//
				//   Continuation
				//   |    Sign
				//   |    |
				//   V    V
				//   101011

				var VLQ_BASE_SHIFT = 5;

				// binary: 100000
				var VLQ_BASE = 1 << VLQ_BASE_SHIFT;

				// binary: 011111
				var VLQ_BASE_MASK = VLQ_BASE - 1;

				// binary: 100000
				var VLQ_CONTINUATION_BIT = VLQ_BASE;

				/**
				 * Converts from a two-complement value to a value where the sign bit is
				 * placed in the least significant bit.  For example, as decimals:
				 *   1 becomes 2 (10 binary), -1 becomes 3 (11 binary)
				 *   2 becomes 4 (100 binary), -2 becomes 5 (101 binary)
				 */
				function toVLQSigned(aValue) {
					return aValue < 0 ? (-aValue << 1) + 1 : (aValue << 1) + 0;
				}

				/**
				 * Converts to a two-complement value from a value where the sign bit is
				 * placed in the least significant bit.  For example, as decimals:
				 *   2 (10 binary) becomes 1, 3 (11 binary) becomes -1
				 *   4 (100 binary) becomes 2, 5 (101 binary) becomes -2
				 */
				function fromVLQSigned(aValue) {
					var isNegative = (aValue & 1) === 1;
					var shifted = aValue >> 1;
					return isNegative ? -shifted : shifted;
				}

				/**
				 * Returns the base 64 VLQ encoded value.
				 */
				exports.encode = function base64VLQ_encode(aValue) {
					var encoded = '';
					var digit;

					var vlq = toVLQSigned(aValue);

					do {
						digit = vlq & VLQ_BASE_MASK;
						vlq >>>= VLQ_BASE_SHIFT;
						if (vlq > 0) {
							// There are still more digits in this value, so we must make sure the
							// continuation bit is marked.
							digit |= VLQ_CONTINUATION_BIT;
						}
						encoded += base64.encode(digit);
					} while (vlq > 0);

					return encoded;
				};

				/**
				 * Decodes the next base 64 VLQ value from the given string and returns the
				 * value and the rest of the string via the out parameter.
				 */
				exports.decode = function base64VLQ_decode(aStr, aIndex, aOutParam) {
					var strLen = aStr.length;
					var result = 0;
					var shift = 0;
					var continuation, digit;

					do {
						if (aIndex >= strLen) {
							throw new Error('Expected more digits in base 64 VLQ value.');
						}

						digit = base64.decode(aStr.charCodeAt(aIndex++));
						if (digit === -1) {
							throw new Error('Invalid base64 digit: ' + aStr.charAt(aIndex - 1));
						}

						continuation = !!(digit & VLQ_CONTINUATION_BIT);
						digit &= VLQ_BASE_MASK;
						result = result + (digit << shift);
						shift += VLQ_BASE_SHIFT;
					} while (continuation);

					aOutParam.value = fromVLQSigned(result);
					aOutParam.rest = aIndex;
				};
			},
			{ './base64': 48 },
		],
		48: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				var intToCharMap = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('');

				/**
				 * Encode an integer in the range of 0 to 63 to a single base 64 digit.
				 */
				exports.encode = function (number) {
					if (0 <= number && number < intToCharMap.length) {
						return intToCharMap[number];
					}
					throw new TypeError('Must be between 0 and 63: ' + number);
				};

				/**
				 * Decode a single base 64 character code digit to an integer. Returns -1 on
				 * failure.
				 */
				exports.decode = function (charCode) {
					var bigA = 65; // 'A'
					var bigZ = 90; // 'Z'

					var littleA = 97; // 'a'
					var littleZ = 122; // 'z'

					var zero = 48; // '0'
					var nine = 57; // '9'

					var plus = 43; // '+'
					var slash = 47; // '/'

					var littleOffset = 26;
					var numberOffset = 52;

					// 0 - 25: ABCDEFGHIJKLMNOPQRSTUVWXYZ
					if (bigA <= charCode && charCode <= bigZ) {
						return charCode - bigA;
					}

					// 26 - 51: abcdefghijklmnopqrstuvwxyz
					if (littleA <= charCode && charCode <= littleZ) {
						return charCode - littleA + littleOffset;
					}

					// 52 - 61: 0123456789
					if (zero <= charCode && charCode <= nine) {
						return charCode - zero + numberOffset;
					}

					// 62: +
					if (charCode == plus) {
						return 62;
					}

					// 63: /
					if (charCode == slash) {
						return 63;
					}

					// Invalid base64 digit.
					return -1;
				};
			},
			{},
		],
		49: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				exports.GREATEST_LOWER_BOUND = 1;
				exports.LEAST_UPPER_BOUND = 2;

				/**
				 * Recursive implementation of binary search.
				 *
				 * @param aLow Indices here and lower do not contain the needle.
				 * @param aHigh Indices here and higher do not contain the needle.
				 * @param aNeedle The element being searched for.
				 * @param aHaystack The non-empty array being searched.
				 * @param aCompare Function which takes two elements and returns -1, 0, or 1.
				 * @param aBias Either 'binarySearch.GREATEST_LOWER_BOUND' or
				 *     'binarySearch.LEAST_UPPER_BOUND'. Specifies whether to return the
				 *     closest element that is smaller than or greater than the one we are
				 *     searching for, respectively, if the exact element cannot be found.
				 */
				function recursiveSearch(aLow, aHigh, aNeedle, aHaystack, aCompare, aBias) {
					// This function terminates when one of the following is true:
					//
					//   1. We find the exact element we are looking for.
					//
					//   2. We did not find the exact element, but we can return the index of
					//      the next-closest element.
					//
					//   3. We did not find the exact element, and there is no next-closest
					//      element than the one we are searching for, so we return -1.
					var mid = Math.floor((aHigh - aLow) / 2) + aLow;
					var cmp = aCompare(aNeedle, aHaystack[mid], true);
					if (cmp === 0) {
						// Found the element we are looking for.
						return mid;
					} else if (cmp > 0) {
						// Our needle is greater than aHaystack[mid].
						if (aHigh - mid > 1) {
							// The element is in the upper half.
							return recursiveSearch(mid, aHigh, aNeedle, aHaystack, aCompare, aBias);
						}

						// The exact needle element was not found in this haystack. Determine if
						// we are in termination case (3) or (2) and return the appropriate thing.
						if (aBias == exports.LEAST_UPPER_BOUND) {
							return aHigh < aHaystack.length ? aHigh : -1;
						} else {
							return mid;
						}
					} else {
						// Our needle is less than aHaystack[mid].
						if (mid - aLow > 1) {
							// The element is in the lower half.
							return recursiveSearch(aLow, mid, aNeedle, aHaystack, aCompare, aBias);
						}

						// we are in termination case (3) or (2) and return the appropriate thing.
						if (aBias == exports.LEAST_UPPER_BOUND) {
							return mid;
						} else {
							return aLow < 0 ? -1 : aLow;
						}
					}
				}

				/**
				 * This is an implementation of binary search which will always try and return
				 * the index of the closest element if there is no exact hit. This is because
				 * mappings between original and generated line/col pairs are single points,
				 * and there is an implicit region between each of them, so a miss just means
				 * that you aren't on the very start of a region.
				 *
				 * @param aNeedle The element you are looking for.
				 * @param aHaystack The array that is being searched.
				 * @param aCompare A function which takes the needle and an element in the
				 *     array and returns -1, 0, or 1 depending on whether the needle is less
				 *     than, equal to, or greater than the element, respectively.
				 * @param aBias Either 'binarySearch.GREATEST_LOWER_BOUND' or
				 *     'binarySearch.LEAST_UPPER_BOUND'. Specifies whether to return the
				 *     closest element that is smaller than or greater than the one we are
				 *     searching for, respectively, if the exact element cannot be found.
				 *     Defaults to 'binarySearch.GREATEST_LOWER_BOUND'.
				 */
				exports.search = function search(aNeedle, aHaystack, aCompare, aBias) {
					if (aHaystack.length === 0) {
						return -1;
					}

					var index = recursiveSearch(
						-1,
						aHaystack.length,
						aNeedle,
						aHaystack,
						aCompare,
						aBias || exports.GREATEST_LOWER_BOUND,
					);
					if (index < 0) {
						return -1;
					}

					// We have found either the exact element, or the next-closest element than
					// the one we are searching for. However, there may be more than one such
					// element. Make sure we always return the smallest of these.
					while (index - 1 >= 0) {
						if (aCompare(aHaystack[index], aHaystack[index - 1], true) !== 0) {
							break;
						}
						--index;
					}

					return index;
				};
			},
			{},
		],
		50: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2014 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				var util = require('./util');

				/**
				 * Determine whether mappingB is after mappingA with respect to generated
				 * position.
				 */
				function generatedPositionAfter(mappingA, mappingB) {
					// Optimized for most common case
					var lineA = mappingA.generatedLine;
					var lineB = mappingB.generatedLine;
					var columnA = mappingA.generatedColumn;
					var columnB = mappingB.generatedColumn;
					return (
						lineB > lineA ||
						(lineB == lineA && columnB >= columnA) ||
						util.compareByGeneratedPositionsInflated(mappingA, mappingB) <= 0
					);
				}

				/**
				 * A data structure to provide a sorted view of accumulated mappings in a
				 * performance conscious manner. It trades a neglibable overhead in general
				 * case for a large speedup in case of mappings being added in order.
				 */
				function MappingList() {
					this._array = [];
					this._sorted = true;
					// Serves as infimum
					this._last = { generatedLine: -1, generatedColumn: 0 };
				}

				/**
				 * Iterate through internal items. This method takes the same arguments that
				 * `Array.prototype.forEach` takes.
				 *
				 * NOTE: The order of the mappings is NOT guaranteed.
				 */
				MappingList.prototype.unsortedForEach = function MappingList_forEach(aCallback, aThisArg) {
					this._array.forEach(aCallback, aThisArg);
				};

				/**
				 * Add the given source mapping.
				 *
				 * @param Object aMapping
				 */
				MappingList.prototype.add = function MappingList_add(aMapping) {
					if (generatedPositionAfter(this._last, aMapping)) {
						this._last = aMapping;
						this._array.push(aMapping);
					} else {
						this._sorted = false;
						this._array.push(aMapping);
					}
				};

				/**
				 * Returns the flat, sorted array of mappings. The mappings are sorted by
				 * generated position.
				 *
				 * WARNING: This method returns internal data without copying, for
				 * performance. The return value must NOT be mutated, and should be treated as
				 * an immutable borrow. If you want to take ownership, you must make your own
				 * copy.
				 */
				MappingList.prototype.toArray = function MappingList_toArray() {
					if (!this._sorted) {
						this._array.sort(util.compareByGeneratedPositionsInflated);
						this._sorted = true;
					}
					return this._array;
				};

				exports.MappingList = MappingList;
			},
			{ './util': 55 },
		],
		51: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				// It turns out that some (most?) JavaScript engines don't self-host
				// `Array.prototype.sort`. This makes sense because C++ will likely remain
				// faster than JS when doing raw CPU-intensive sorting. However, when using a
				// custom comparator function, calling back and forth between the VM's C++ and
				// JIT'd JS is rather slow *and* loses JIT type information, resulting in
				// worse generated code for the comparator function than would be optimal. In
				// fact, when sorting with a comparator, these costs outweigh the benefits of
				// sorting in C++. By using our own JS-implemented Quick Sort (below), we get
				// a ~3500ms mean speed-up in `bench/bench.html`.

				/**
				 * Swap the elements indexed by `x` and `y` in the array `ary`.
				 *
				 * @param {Array} ary
				 *        The array.
				 * @param {Number} x
				 *        The index of the first item.
				 * @param {Number} y
				 *        The index of the second item.
				 */
				function swap(ary, x, y) {
					var temp = ary[x];
					ary[x] = ary[y];
					ary[y] = temp;
				}

				/**
				 * Returns a random integer within the range `low .. high` inclusive.
				 *
				 * @param {Number} low
				 *        The lower bound on the range.
				 * @param {Number} high
				 *        The upper bound on the range.
				 */
				function randomIntInRange(low, high) {
					return Math.round(low + Math.random() * (high - low));
				}

				/**
				 * The Quick Sort algorithm.
				 *
				 * @param {Array} ary
				 *        An array to sort.
				 * @param {function} comparator
				 *        Function to use to compare two items.
				 * @param {Number} p
				 *        Start index of the array
				 * @param {Number} r
				 *        End index of the array
				 */
				function doQuickSort(ary, comparator, p, r) {
					// If our lower bound is less than our upper bound, we (1) partition the
					// array into two pieces and (2) recurse on each half. If it is not, this is
					// the empty array and our base case.

					if (p < r) {
						// (1) Partitioning.
						//
						// The partitioning chooses a pivot between `p` and `r` and moves all
						// elements that are less than or equal to the pivot to the before it, and
						// all the elements that are greater than it after it. The effect is that
						// once partition is done, the pivot is in the exact place it will be when
						// the array is put in sorted order, and it will not need to be moved
						// again. This runs in O(n) time.

						// Always choose a random pivot so that an input array which is reverse
						// sorted does not cause O(n^2) running time.
						var pivotIndex = randomIntInRange(p, r);
						var i = p - 1;

						swap(ary, pivotIndex, r);
						var pivot = ary[r];

						// Immediately after `j` is incremented in this loop, the following hold
						// true:
						//
						//   * Every element in `ary[p .. i]` is less than or equal to the pivot.
						//
						//   * Every element in `ary[i+1 .. j-1]` is greater than the pivot.
						for (var j = p; j < r; j++) {
							if (comparator(ary[j], pivot) <= 0) {
								i += 1;
								swap(ary, i, j);
							}
						}

						swap(ary, i + 1, j);
						var q = i + 1;

						// (2) Recurse on each half.

						doQuickSort(ary, comparator, p, q - 1);
						doQuickSort(ary, comparator, q + 1, r);
					}
				}

				/**
				 * Sort the given array in-place with the given comparator function.
				 *
				 * @param {Array} ary
				 *        An array to sort.
				 * @param {function} comparator
				 *        Function to use to compare two items.
				 */
				exports.quickSort = function (ary, comparator) {
					doQuickSort(ary, comparator, 0, ary.length - 1);
				};
			},
			{},
		],
		52: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				var util = require('./util');
				var binarySearch = require('./binary-search');
				var ArraySet = require('./array-set').ArraySet;
				var base64VLQ = require('./base64-vlq');
				var quickSort = require('./quick-sort').quickSort;

				function SourceMapConsumer(aSourceMap, aSourceMapURL) {
					var sourceMap = aSourceMap;
					if (typeof aSourceMap === 'string') {
						sourceMap = util.parseSourceMapInput(aSourceMap);
					}

					return sourceMap.sections != null
						? new IndexedSourceMapConsumer(sourceMap, aSourceMapURL)
						: new BasicSourceMapConsumer(sourceMap, aSourceMapURL);
				}

				SourceMapConsumer.fromSourceMap = function (aSourceMap, aSourceMapURL) {
					return BasicSourceMapConsumer.fromSourceMap(aSourceMap, aSourceMapURL);
				};

				/**
				 * The version of the source mapping spec that we are consuming.
				 */
				SourceMapConsumer.prototype._version = 3;

				// `__generatedMappings` and `__originalMappings` are arrays that hold the
				// parsed mapping coordinates from the source map's "mappings" attribute. They
				// are lazily instantiated, accessed via the `_generatedMappings` and
				// `_originalMappings` getters respectively, and we only parse the mappings
				// and create these arrays once queried for a source location. We jump through
				// these hoops because there can be many thousands of mappings, and parsing
				// them is expensive, so we only want to do it if we must.
				//
				// Each object in the arrays is of the form:
				//
				//     {
				//       generatedLine: The line number in the generated code,
				//       generatedColumn: The column number in the generated code,
				//       source: The path to the original source file that generated this
				//               chunk of code,
				//       originalLine: The line number in the original source that
				//                     corresponds to this chunk of generated code,
				//       originalColumn: The column number in the original source that
				//                       corresponds to this chunk of generated code,
				//       name: The name of the original symbol which generated this chunk of
				//             code.
				//     }
				//
				// All properties except for `generatedLine` and `generatedColumn` can be
				// `null`.
				//
				// `_generatedMappings` is ordered by the generated positions.
				//
				// `_originalMappings` is ordered by the original positions.

				SourceMapConsumer.prototype.__generatedMappings = null;
				Object.defineProperty(SourceMapConsumer.prototype, '_generatedMappings', {
					configurable: true,
					enumerable: true,
					get: function () {
						if (!this.__generatedMappings) {
							this._parseMappings(this._mappings, this.sourceRoot);
						}

						return this.__generatedMappings;
					},
				});

				SourceMapConsumer.prototype.__originalMappings = null;
				Object.defineProperty(SourceMapConsumer.prototype, '_originalMappings', {
					configurable: true,
					enumerable: true,
					get: function () {
						if (!this.__originalMappings) {
							this._parseMappings(this._mappings, this.sourceRoot);
						}

						return this.__originalMappings;
					},
				});

				SourceMapConsumer.prototype._charIsMappingSeparator = function SourceMapConsumer_charIsMappingSeparator(
					aStr,
					index,
				) {
					var c = aStr.charAt(index);
					return c === ';' || c === ',';
				};

				/**
				 * Parse the mappings in a string in to a data structure which we can easily
				 * query (the ordered arrays in the `this.__generatedMappings` and
				 * `this.__originalMappings` properties).
				 */
				SourceMapConsumer.prototype._parseMappings = function SourceMapConsumer_parseMappings(
					aStr,
					aSourceRoot,
				) {
					throw new Error('Subclasses must implement _parseMappings');
				};

				SourceMapConsumer.GENERATED_ORDER = 1;
				SourceMapConsumer.ORIGINAL_ORDER = 2;

				SourceMapConsumer.GREATEST_LOWER_BOUND = 1;
				SourceMapConsumer.LEAST_UPPER_BOUND = 2;

				/**
				 * Iterate over each mapping between an original source/line/column and a
				 * generated line/column in this source map.
				 *
				 * @param Function aCallback
				 *        The function that is called with each mapping.
				 * @param Object aContext
				 *        Optional. If specified, this object will be the value of `this` every
				 *        time that `aCallback` is called.
				 * @param aOrder
				 *        Either `SourceMapConsumer.GENERATED_ORDER` or
				 *        `SourceMapConsumer.ORIGINAL_ORDER`. Specifies whether you want to
				 *        iterate over the mappings sorted by the generated file's line/column
				 *        order or the original's source/line/column order, respectively. Defaults to
				 *        `SourceMapConsumer.GENERATED_ORDER`.
				 */
				SourceMapConsumer.prototype.eachMapping = function SourceMapConsumer_eachMapping(
					aCallback,
					aContext,
					aOrder,
				) {
					var context = aContext || null;
					var order = aOrder || SourceMapConsumer.GENERATED_ORDER;

					var mappings;
					switch (order) {
						case SourceMapConsumer.GENERATED_ORDER:
							mappings = this._generatedMappings;
							break;
						case SourceMapConsumer.ORIGINAL_ORDER:
							mappings = this._originalMappings;
							break;
						default:
							throw new Error('Unknown order of iteration.');
					}

					var sourceRoot = this.sourceRoot;
					mappings
						.map(function (mapping) {
							var source = mapping.source === null ? null : this._sources.at(mapping.source);
							source = util.computeSourceURL(sourceRoot, source, this._sourceMapURL);
							return {
								source: source,
								generatedLine: mapping.generatedLine,
								generatedColumn: mapping.generatedColumn,
								originalLine: mapping.originalLine,
								originalColumn: mapping.originalColumn,
								name: mapping.name === null ? null : this._names.at(mapping.name),
							};
						}, this)
						.forEach(aCallback, context);
				};

				/**
				 * Returns all generated line and column information for the original source,
				 * line, and column provided. If no column is provided, returns all mappings
				 * corresponding to a either the line we are searching for or the next
				 * closest line that has any mappings. Otherwise, returns all mappings
				 * corresponding to the given line and either the column we are searching for
				 * or the next closest column that has any offsets.
				 *
				 * The only argument is an object with the following properties:
				 *
				 *   - source: The filename of the original source.
				 *   - line: The line number in the original source.  The line number is 1-based.
				 *   - column: Optional. the column number in the original source.
				 *    The column number is 0-based.
				 *
				 * and an array of objects is returned, each with the following properties:
				 *
				 *   - line: The line number in the generated source, or null.  The
				 *    line number is 1-based.
				 *   - column: The column number in the generated source, or null.
				 *    The column number is 0-based.
				 */
				SourceMapConsumer.prototype.allGeneratedPositionsFor = function SourceMapConsumer_allGeneratedPositionsFor(
					aArgs,
				) {
					var line = util.getArg(aArgs, 'line');

					// When there is no exact match, BasicSourceMapConsumer.prototype._findMapping
					// returns the index of the closest mapping less than the needle. By
					// setting needle.originalColumn to 0, we thus find the last mapping for
					// the given line, provided such a mapping exists.
					var needle = {
						source: util.getArg(aArgs, 'source'),
						originalLine: line,
						originalColumn: util.getArg(aArgs, 'column', 0),
					};

					needle.source = this._findSourceIndex(needle.source);
					if (needle.source < 0) {
						return [];
					}

					var mappings = [];

					var index = this._findMapping(
						needle,
						this._originalMappings,
						'originalLine',
						'originalColumn',
						util.compareByOriginalPositions,
						binarySearch.LEAST_UPPER_BOUND,
					);
					if (index >= 0) {
						var mapping = this._originalMappings[index];

						if (aArgs.column === undefined) {
							var originalLine = mapping.originalLine;

							// Iterate until either we run out of mappings, or we run into
							// a mapping for a different line than the one we found. Since
							// mappings are sorted, this is guaranteed to find all mappings for
							// the line we found.
							while (mapping && mapping.originalLine === originalLine) {
								mappings.push({
									line: util.getArg(mapping, 'generatedLine', null),
									column: util.getArg(mapping, 'generatedColumn', null),
									lastColumn: util.getArg(mapping, 'lastGeneratedColumn', null),
								});

								mapping = this._originalMappings[++index];
							}
						} else {
							var originalColumn = mapping.originalColumn;

							// Iterate until either we run out of mappings, or we run into
							// a mapping for a different line than the one we were searching for.
							// Since mappings are sorted, this is guaranteed to find all mappings for
							// the line we are searching for.
							while (
								mapping &&
								mapping.originalLine === line &&
								mapping.originalColumn == originalColumn
							) {
								mappings.push({
									line: util.getArg(mapping, 'generatedLine', null),
									column: util.getArg(mapping, 'generatedColumn', null),
									lastColumn: util.getArg(mapping, 'lastGeneratedColumn', null),
								});

								mapping = this._originalMappings[++index];
							}
						}
					}

					return mappings;
				};

				exports.SourceMapConsumer = SourceMapConsumer;

				/**
				 * A BasicSourceMapConsumer instance represents a parsed source map which we can
				 * query for information about the original file positions by giving it a file
				 * position in the generated source.
				 *
				 * The first parameter is the raw source map (either as a JSON string, or
				 * already parsed to an object). According to the spec, source maps have the
				 * following attributes:
				 *
				 *   - version: Which version of the source map spec this map is following.
				 *   - sources: An array of URLs to the original source files.
				 *   - names: An array of identifiers which can be referrenced by individual mappings.
				 *   - sourceRoot: Optional. The URL root from which all sources are relative.
				 *   - sourcesContent: Optional. An array of contents of the original source files.
				 *   - mappings: A string of base64 VLQs which contain the actual mappings.
				 *   - file: Optional. The generated file this source map is associated with.
				 *
				 * Here is an example source map, taken from the source map spec[0]:
				 *
				 *     {
				 *       version : 3,
				 *       file: "out.js",
				 *       sourceRoot : "",
				 *       sources: ["foo.js", "bar.js"],
				 *       names: ["src", "maps", "are", "fun"],
				 *       mappings: "AA,AB;;ABCDE;"
				 *     }
				 *
				 * The second parameter, if given, is a string whose value is the URL
				 * at which the source map was found.  This URL is used to compute the
				 * sources array.
				 *
				 * [0]: https://docs.google.com/document/d/1U1RGAehQwRypUTovF1KRlpiOFze0b-_2gc6fAH0KY0k/edit?pli=1#
				 */
				function BasicSourceMapConsumer(aSourceMap, aSourceMapURL) {
					var sourceMap = aSourceMap;
					if (typeof aSourceMap === 'string') {
						sourceMap = util.parseSourceMapInput(aSourceMap);
					}

					var version = util.getArg(sourceMap, 'version');
					var sources = util.getArg(sourceMap, 'sources');
					// Sass 3.3 leaves out the 'names' array, so we deviate from the spec (which
					// requires the array) to play nice here.
					var names = util.getArg(sourceMap, 'names', []);
					var sourceRoot = util.getArg(sourceMap, 'sourceRoot', null);
					var sourcesContent = util.getArg(sourceMap, 'sourcesContent', null);
					var mappings = util.getArg(sourceMap, 'mappings');
					var file = util.getArg(sourceMap, 'file', null);

					// Once again, Sass deviates from the spec and supplies the version as a
					// string rather than a number, so we use loose equality checking here.
					if (version != this._version) {
						throw new Error('Unsupported version: ' + version);
					}

					if (sourceRoot) {
						sourceRoot = util.normalize(sourceRoot);
					}

					sources = sources
						.map(String)
						// Some source maps produce relative source paths like "./foo.js" instead of
						// "foo.js".  Normalize these first so that future comparisons will succeed.
						// See bugzil.la/1090768.
						.map(util.normalize)
						// Always ensure that absolute sources are internally stored relative to
						// the source root, if the source root is absolute. Not doing this would
						// be particularly problematic when the source root is a prefix of the
						// source (valid, but why??). See github issue #199 and bugzil.la/1188982.
						.map(function (source) {
							return sourceRoot && util.isAbsolute(sourceRoot) && util.isAbsolute(source)
								? util.relative(sourceRoot, source)
								: source;
						});

					// Pass `true` below to allow duplicate names and sources. While source maps
					// are intended to be compressed and deduplicated, the TypeScript compiler
					// sometimes generates source maps with duplicates in them. See Github issue
					// #72 and bugzil.la/889492.
					this._names = ArraySet.fromArray(names.map(String), true);
					this._sources = ArraySet.fromArray(sources, true);

					this._absoluteSources = this._sources.toArray().map(function (s) {
						return util.computeSourceURL(sourceRoot, s, aSourceMapURL);
					});

					this.sourceRoot = sourceRoot;
					this.sourcesContent = sourcesContent;
					this._mappings = mappings;
					this._sourceMapURL = aSourceMapURL;
					this.file = file;
				}

				BasicSourceMapConsumer.prototype = Object.create(SourceMapConsumer.prototype);
				BasicSourceMapConsumer.prototype.consumer = SourceMapConsumer;

				/**
				 * Utility function to find the index of a source.  Returns -1 if not
				 * found.
				 */
				BasicSourceMapConsumer.prototype._findSourceIndex = function (aSource) {
					var relativeSource = aSource;
					if (this.sourceRoot != null) {
						relativeSource = util.relative(this.sourceRoot, relativeSource);
					}

					if (this._sources.has(relativeSource)) {
						return this._sources.indexOf(relativeSource);
					}

					// Maybe aSource is an absolute URL as returned by |sources|.  In
					// this case we can't simply undo the transform.
					var i;
					for (i = 0; i < this._absoluteSources.length; ++i) {
						if (this._absoluteSources[i] == aSource) {
							return i;
						}
					}

					return -1;
				};

				/**
				 * Create a BasicSourceMapConsumer from a SourceMapGenerator.
				 *
				 * @param SourceMapGenerator aSourceMap
				 *        The source map that will be consumed.
				 * @param String aSourceMapURL
				 *        The URL at which the source map can be found (optional)
				 * @returns BasicSourceMapConsumer
				 */
				BasicSourceMapConsumer.fromSourceMap = function SourceMapConsumer_fromSourceMap(
					aSourceMap,
					aSourceMapURL,
				) {
					var smc = Object.create(BasicSourceMapConsumer.prototype);

					var names = (smc._names = ArraySet.fromArray(aSourceMap._names.toArray(), true));
					var sources = (smc._sources = ArraySet.fromArray(aSourceMap._sources.toArray(), true));
					smc.sourceRoot = aSourceMap._sourceRoot;
					smc.sourcesContent = aSourceMap._generateSourcesContent(smc._sources.toArray(), smc.sourceRoot);
					smc.file = aSourceMap._file;
					smc._sourceMapURL = aSourceMapURL;
					smc._absoluteSources = smc._sources.toArray().map(function (s) {
						return util.computeSourceURL(smc.sourceRoot, s, aSourceMapURL);
					});

					// Because we are modifying the entries (by converting string sources and
					// names to indices into the sources and names ArraySets), we have to make
					// a copy of the entry or else bad things happen. Shared mutable state
					// strikes again! See github issue #191.

					var generatedMappings = aSourceMap._mappings.toArray().slice();
					var destGeneratedMappings = (smc.__generatedMappings = []);
					var destOriginalMappings = (smc.__originalMappings = []);

					for (var i = 0, length = generatedMappings.length; i < length; i++) {
						var srcMapping = generatedMappings[i];
						var destMapping = new Mapping();
						destMapping.generatedLine = srcMapping.generatedLine;
						destMapping.generatedColumn = srcMapping.generatedColumn;

						if (srcMapping.source) {
							destMapping.source = sources.indexOf(srcMapping.source);
							destMapping.originalLine = srcMapping.originalLine;
							destMapping.originalColumn = srcMapping.originalColumn;

							if (srcMapping.name) {
								destMapping.name = names.indexOf(srcMapping.name);
							}

							destOriginalMappings.push(destMapping);
						}

						destGeneratedMappings.push(destMapping);
					}

					quickSort(smc.__originalMappings, util.compareByOriginalPositions);

					return smc;
				};

				/**
				 * The version of the source mapping spec that we are consuming.
				 */
				BasicSourceMapConsumer.prototype._version = 3;

				/**
				 * The list of original sources.
				 */
				Object.defineProperty(BasicSourceMapConsumer.prototype, 'sources', {
					get: function () {
						return this._absoluteSources.slice();
					},
				});

				/**
				 * Provide the JIT with a nice shape / hidden class.
				 */
				function Mapping() {
					this.generatedLine = 0;
					this.generatedColumn = 0;
					this.source = null;
					this.originalLine = null;
					this.originalColumn = null;
					this.name = null;
				}

				/**
				 * Parse the mappings in a string in to a data structure which we can easily
				 * query (the ordered arrays in the `this.__generatedMappings` and
				 * `this.__originalMappings` properties).
				 */
				BasicSourceMapConsumer.prototype._parseMappings = function SourceMapConsumer_parseMappings(
					aStr,
					aSourceRoot,
				) {
					var generatedLine = 1;
					var previousGeneratedColumn = 0;
					var previousOriginalLine = 0;
					var previousOriginalColumn = 0;
					var previousSource = 0;
					var previousName = 0;
					var length = aStr.length;
					var index = 0;
					var cachedSegments = {};
					var temp = {};
					var originalMappings = [];
					var generatedMappings = [];
					var mapping, str, segment, end, value;

					while (index < length) {
						if (aStr.charAt(index) === ';') {
							generatedLine++;
							index++;
							previousGeneratedColumn = 0;
						} else if (aStr.charAt(index) === ',') {
							index++;
						} else {
							mapping = new Mapping();
							mapping.generatedLine = generatedLine;

							// Because each offset is encoded relative to the previous one,
							// many segments often have the same encoding. We can exploit this
							// fact by caching the parsed variable length fields of each segment,
							// allowing us to avoid a second parse if we encounter the same
							// segment again.
							for (end = index; end < length; end++) {
								if (this._charIsMappingSeparator(aStr, end)) {
									break;
								}
							}
							str = aStr.slice(index, end);

							segment = cachedSegments[str];
							if (segment) {
								index += str.length;
							} else {
								segment = [];
								while (index < end) {
									base64VLQ.decode(aStr, index, temp);
									value = temp.value;
									index = temp.rest;
									segment.push(value);
								}

								if (segment.length === 2) {
									throw new Error('Found a source, but no line and column');
								}

								if (segment.length === 3) {
									throw new Error('Found a source and line, but no column');
								}

								cachedSegments[str] = segment;
							}

							// Generated column.
							mapping.generatedColumn = previousGeneratedColumn + segment[0];
							previousGeneratedColumn = mapping.generatedColumn;

							if (segment.length > 1) {
								// Original source.
								mapping.source = previousSource + segment[1];
								previousSource += segment[1];

								// Original line.
								mapping.originalLine = previousOriginalLine + segment[2];
								previousOriginalLine = mapping.originalLine;
								// Lines are stored 0-based
								mapping.originalLine += 1;

								// Original column.
								mapping.originalColumn = previousOriginalColumn + segment[3];
								previousOriginalColumn = mapping.originalColumn;

								if (segment.length > 4) {
									// Original name.
									mapping.name = previousName + segment[4];
									previousName += segment[4];
								}
							}

							generatedMappings.push(mapping);
							if (typeof mapping.originalLine === 'number') {
								originalMappings.push(mapping);
							}
						}
					}

					quickSort(generatedMappings, util.compareByGeneratedPositionsDeflated);
					this.__generatedMappings = generatedMappings;

					quickSort(originalMappings, util.compareByOriginalPositions);
					this.__originalMappings = originalMappings;
				};

				/**
				 * Find the mapping that best matches the hypothetical "needle" mapping that
				 * we are searching for in the given "haystack" of mappings.
				 */
				BasicSourceMapConsumer.prototype._findMapping = function SourceMapConsumer_findMapping(
					aNeedle,
					aMappings,
					aLineName,
					aColumnName,
					aComparator,
					aBias,
				) {
					// To return the position we are searching for, we must first find the
					// mapping for the given position and then return the opposite position it
					// points to. Because the mappings are sorted, we can use binary search to
					// find the best mapping.

					if (aNeedle[aLineName] <= 0) {
						throw new TypeError('Line must be greater than or equal to 1, got ' + aNeedle[aLineName]);
					}
					if (aNeedle[aColumnName] < 0) {
						throw new TypeError('Column must be greater than or equal to 0, got ' + aNeedle[aColumnName]);
					}

					return binarySearch.search(aNeedle, aMappings, aComparator, aBias);
				};

				/**
				 * Compute the last column for each generated mapping. The last column is
				 * inclusive.
				 */
				BasicSourceMapConsumer.prototype.computeColumnSpans = function SourceMapConsumer_computeColumnSpans() {
					for (var index = 0; index < this._generatedMappings.length; ++index) {
						var mapping = this._generatedMappings[index];

						// Mappings do not contain a field for the last generated columnt. We
						// can come up with an optimistic estimate, however, by assuming that
						// mappings are contiguous (i.e. given two consecutive mappings, the
						// first mapping ends where the second one starts).
						if (index + 1 < this._generatedMappings.length) {
							var nextMapping = this._generatedMappings[index + 1];

							if (mapping.generatedLine === nextMapping.generatedLine) {
								mapping.lastGeneratedColumn = nextMapping.generatedColumn - 1;
								continue;
							}
						}

						// The last mapping for each line spans the entire line.
						mapping.lastGeneratedColumn = Infinity;
					}
				};

				/**
				 * Returns the original source, line, and column information for the generated
				 * source's line and column positions provided. The only argument is an object
				 * with the following properties:
				 *
				 *   - line: The line number in the generated source.  The line number
				 *     is 1-based.
				 *   - column: The column number in the generated source.  The column
				 *     number is 0-based.
				 *   - bias: Either 'SourceMapConsumer.GREATEST_LOWER_BOUND' or
				 *     'SourceMapConsumer.LEAST_UPPER_BOUND'. Specifies whether to return the
				 *     closest element that is smaller than or greater than the one we are
				 *     searching for, respectively, if the exact element cannot be found.
				 *     Defaults to 'SourceMapConsumer.GREATEST_LOWER_BOUND'.
				 *
				 * and an object is returned with the following properties:
				 *
				 *   - source: The original source file, or null.
				 *   - line: The line number in the original source, or null.  The
				 *     line number is 1-based.
				 *   - column: The column number in the original source, or null.  The
				 *     column number is 0-based.
				 *   - name: The original identifier, or null.
				 */
				BasicSourceMapConsumer.prototype.originalPositionFor = function SourceMapConsumer_originalPositionFor(
					aArgs,
				) {
					var needle = {
						generatedLine: util.getArg(aArgs, 'line'),
						generatedColumn: util.getArg(aArgs, 'column'),
					};

					var index = this._findMapping(
						needle,
						this._generatedMappings,
						'generatedLine',
						'generatedColumn',
						util.compareByGeneratedPositionsDeflated,
						util.getArg(aArgs, 'bias', SourceMapConsumer.GREATEST_LOWER_BOUND),
					);

					if (index >= 0) {
						var mapping = this._generatedMappings[index];

						if (mapping.generatedLine === needle.generatedLine) {
							var source = util.getArg(mapping, 'source', null);
							if (source !== null) {
								source = this._sources.at(source);
								source = util.computeSourceURL(this.sourceRoot, source, this._sourceMapURL);
							}
							var name = util.getArg(mapping, 'name', null);
							if (name !== null) {
								name = this._names.at(name);
							}
							return {
								source: source,
								line: util.getArg(mapping, 'originalLine', null),
								column: util.getArg(mapping, 'originalColumn', null),
								name: name,
							};
						}
					}

					return {
						source: null,
						line: null,
						column: null,
						name: null,
					};
				};

				/**
				 * Return true if we have the source content for every source in the source
				 * map, false otherwise.
				 */
				BasicSourceMapConsumer.prototype.hasContentsOfAllSources = function BasicSourceMapConsumer_hasContentsOfAllSources() {
					if (!this.sourcesContent) {
						return false;
					}
					return (
						this.sourcesContent.length >= this._sources.size() &&
						!this.sourcesContent.some(function (sc) {
							return sc == null;
						})
					);
				};

				/**
				 * Returns the original source content. The only argument is the url of the
				 * original source file. Returns null if no original source content is
				 * available.
				 */
				BasicSourceMapConsumer.prototype.sourceContentFor = function SourceMapConsumer_sourceContentFor(
					aSource,
					nullOnMissing,
				) {
					if (!this.sourcesContent) {
						return null;
					}

					var index = this._findSourceIndex(aSource);
					if (index >= 0) {
						return this.sourcesContent[index];
					}

					var relativeSource = aSource;
					if (this.sourceRoot != null) {
						relativeSource = util.relative(this.sourceRoot, relativeSource);
					}

					var url;
					if (this.sourceRoot != null && (url = util.urlParse(this.sourceRoot))) {
						// XXX: file:// URIs and absolute paths lead to unexpected behavior for
						// many users. We can help them out when they expect file:// URIs to
						// behave like it would if they were running a local HTTP server. See
						// https://bugzilla.mozilla.org/show_bug.cgi?id=885597.
						var fileUriAbsPath = relativeSource.replace(/^file:\/\//, '');
						if (url.scheme == 'file' && this._sources.has(fileUriAbsPath)) {
							return this.sourcesContent[this._sources.indexOf(fileUriAbsPath)];
						}

						if ((!url.path || url.path == '/') && this._sources.has('/' + relativeSource)) {
							return this.sourcesContent[this._sources.indexOf('/' + relativeSource)];
						}
					}

					// This function is used recursively from
					// IndexedSourceMapConsumer.prototype.sourceContentFor. In that case, we
					// don't want to throw if we can't find the source - we just want to
					// return null, so we provide a flag to exit gracefully.
					if (nullOnMissing) {
						return null;
					} else {
						throw new Error('"' + relativeSource + '" is not in the SourceMap.');
					}
				};

				/**
				 * Returns the generated line and column information for the original source,
				 * line, and column positions provided. The only argument is an object with
				 * the following properties:
				 *
				 *   - source: The filename of the original source.
				 *   - line: The line number in the original source.  The line number
				 *     is 1-based.
				 *   - column: The column number in the original source.  The column
				 *     number is 0-based.
				 *   - bias: Either 'SourceMapConsumer.GREATEST_LOWER_BOUND' or
				 *     'SourceMapConsumer.LEAST_UPPER_BOUND'. Specifies whether to return the
				 *     closest element that is smaller than or greater than the one we are
				 *     searching for, respectively, if the exact element cannot be found.
				 *     Defaults to 'SourceMapConsumer.GREATEST_LOWER_BOUND'.
				 *
				 * and an object is returned with the following properties:
				 *
				 *   - line: The line number in the generated source, or null.  The
				 *     line number is 1-based.
				 *   - column: The column number in the generated source, or null.
				 *     The column number is 0-based.
				 */
				BasicSourceMapConsumer.prototype.generatedPositionFor = function SourceMapConsumer_generatedPositionFor(
					aArgs,
				) {
					var source = util.getArg(aArgs, 'source');
					source = this._findSourceIndex(source);
					if (source < 0) {
						return {
							line: null,
							column: null,
							lastColumn: null,
						};
					}

					var needle = {
						source: source,
						originalLine: util.getArg(aArgs, 'line'),
						originalColumn: util.getArg(aArgs, 'column'),
					};

					var index = this._findMapping(
						needle,
						this._originalMappings,
						'originalLine',
						'originalColumn',
						util.compareByOriginalPositions,
						util.getArg(aArgs, 'bias', SourceMapConsumer.GREATEST_LOWER_BOUND),
					);

					if (index >= 0) {
						var mapping = this._originalMappings[index];

						if (mapping.source === needle.source) {
							return {
								line: util.getArg(mapping, 'generatedLine', null),
								column: util.getArg(mapping, 'generatedColumn', null),
								lastColumn: util.getArg(mapping, 'lastGeneratedColumn', null),
							};
						}
					}

					return {
						line: null,
						column: null,
						lastColumn: null,
					};
				};

				exports.BasicSourceMapConsumer = BasicSourceMapConsumer;

				/**
				 * An IndexedSourceMapConsumer instance represents a parsed source map which
				 * we can query for information. It differs from BasicSourceMapConsumer in
				 * that it takes "indexed" source maps (i.e. ones with a "sections" field) as
				 * input.
				 *
				 * The first parameter is a raw source map (either as a JSON string, or already
				 * parsed to an object). According to the spec for indexed source maps, they
				 * have the following attributes:
				 *
				 *   - version: Which version of the source map spec this map is following.
				 *   - file: Optional. The generated file this source map is associated with.
				 *   - sections: A list of section definitions.
				 *
				 * Each value under the "sections" field has two fields:
				 *   - offset: The offset into the original specified at which this section
				 *       begins to apply, defined as an object with a "line" and "column"
				 *       field.
				 *   - map: A source map definition. This source map could also be indexed,
				 *       but doesn't have to be.
				 *
				 * Instead of the "map" field, it's also possible to have a "url" field
				 * specifying a URL to retrieve a source map from, but that's currently
				 * unsupported.
				 *
				 * Here's an example source map, taken from the source map spec[0], but
				 * modified to omit a section which uses the "url" field.
				 *
				 *  {
				 *    version : 3,
				 *    file: "app.js",
				 *    sections: [{
				 *      offset: {line:100, column:10},
				 *      map: {
				 *        version : 3,
				 *        file: "section.js",
				 *        sources: ["foo.js", "bar.js"],
				 *        names: ["src", "maps", "are", "fun"],
				 *        mappings: "AAAA,E;;ABCDE;"
				 *      }
				 *    }],
				 *  }
				 *
				 * The second parameter, if given, is a string whose value is the URL
				 * at which the source map was found.  This URL is used to compute the
				 * sources array.
				 *
				 * [0]: https://docs.google.com/document/d/1U1RGAehQwRypUTovF1KRlpiOFze0b-_2gc6fAH0KY0k/edit#heading=h.535es3xeprgt
				 */
				function IndexedSourceMapConsumer(aSourceMap, aSourceMapURL) {
					var sourceMap = aSourceMap;
					if (typeof aSourceMap === 'string') {
						sourceMap = util.parseSourceMapInput(aSourceMap);
					}

					var version = util.getArg(sourceMap, 'version');
					var sections = util.getArg(sourceMap, 'sections');

					if (version != this._version) {
						throw new Error('Unsupported version: ' + version);
					}

					this._sources = new ArraySet();
					this._names = new ArraySet();

					var lastOffset = {
						line: -1,
						column: 0,
					};
					this._sections = sections.map(function (s) {
						if (s.url) {
							// The url field will require support for asynchronicity.
							// See https://github.com/mozilla/source-map/issues/16
							throw new Error('Support for url field in sections not implemented.');
						}
						var offset = util.getArg(s, 'offset');
						var offsetLine = util.getArg(offset, 'line');
						var offsetColumn = util.getArg(offset, 'column');

						if (
							offsetLine < lastOffset.line ||
							(offsetLine === lastOffset.line && offsetColumn < lastOffset.column)
						) {
							throw new Error('Section offsets must be ordered and non-overlapping.');
						}
						lastOffset = offset;

						return {
							generatedOffset: {
								// The offset fields are 0-based, but we use 1-based indices when
								// encoding/decoding from VLQ.
								generatedLine: offsetLine + 1,
								generatedColumn: offsetColumn + 1,
							},
							consumer: new SourceMapConsumer(util.getArg(s, 'map'), aSourceMapURL),
						};
					});
				}

				IndexedSourceMapConsumer.prototype = Object.create(SourceMapConsumer.prototype);
				IndexedSourceMapConsumer.prototype.constructor = SourceMapConsumer;

				/**
				 * The version of the source mapping spec that we are consuming.
				 */
				IndexedSourceMapConsumer.prototype._version = 3;

				/**
				 * The list of original sources.
				 */
				Object.defineProperty(IndexedSourceMapConsumer.prototype, 'sources', {
					get: function () {
						var sources = [];
						for (var i = 0; i < this._sections.length; i++) {
							for (var j = 0; j < this._sections[i].consumer.sources.length; j++) {
								sources.push(this._sections[i].consumer.sources[j]);
							}
						}
						return sources;
					},
				});

				/**
				 * Returns the original source, line, and column information for the generated
				 * source's line and column positions provided. The only argument is an object
				 * with the following properties:
				 *
				 *   - line: The line number in the generated source.  The line number
				 *     is 1-based.
				 *   - column: The column number in the generated source.  The column
				 *     number is 0-based.
				 *
				 * and an object is returned with the following properties:
				 *
				 *   - source: The original source file, or null.
				 *   - line: The line number in the original source, or null.  The
				 *     line number is 1-based.
				 *   - column: The column number in the original source, or null.  The
				 *     column number is 0-based.
				 *   - name: The original identifier, or null.
				 */
				IndexedSourceMapConsumer.prototype.originalPositionFor = function IndexedSourceMapConsumer_originalPositionFor(
					aArgs,
				) {
					var needle = {
						generatedLine: util.getArg(aArgs, 'line'),
						generatedColumn: util.getArg(aArgs, 'column'),
					};

					// Find the section containing the generated position we're trying to map
					// to an original position.
					var sectionIndex = binarySearch.search(needle, this._sections, function (needle, section) {
						var cmp = needle.generatedLine - section.generatedOffset.generatedLine;
						if (cmp) {
							return cmp;
						}

						return needle.generatedColumn - section.generatedOffset.generatedColumn;
					});
					var section = this._sections[sectionIndex];

					if (!section) {
						return {
							source: null,
							line: null,
							column: null,
							name: null,
						};
					}

					return section.consumer.originalPositionFor({
						line: needle.generatedLine - (section.generatedOffset.generatedLine - 1),
						column:
							needle.generatedColumn -
							(section.generatedOffset.generatedLine === needle.generatedLine
								? section.generatedOffset.generatedColumn - 1
								: 0),
						bias: aArgs.bias,
					});
				};

				/**
				 * Return true if we have the source content for every source in the source
				 * map, false otherwise.
				 */
				IndexedSourceMapConsumer.prototype.hasContentsOfAllSources = function IndexedSourceMapConsumer_hasContentsOfAllSources() {
					return this._sections.every(function (s) {
						return s.consumer.hasContentsOfAllSources();
					});
				};

				/**
				 * Returns the original source content. The only argument is the url of the
				 * original source file. Returns null if no original source content is
				 * available.
				 */
				IndexedSourceMapConsumer.prototype.sourceContentFor = function IndexedSourceMapConsumer_sourceContentFor(
					aSource,
					nullOnMissing,
				) {
					for (var i = 0; i < this._sections.length; i++) {
						var section = this._sections[i];

						var content = section.consumer.sourceContentFor(aSource, true);
						if (content) {
							return content;
						}
					}
					if (nullOnMissing) {
						return null;
					} else {
						throw new Error('"' + aSource + '" is not in the SourceMap.');
					}
				};

				/**
				 * Returns the generated line and column information for the original source,
				 * line, and column positions provided. The only argument is an object with
				 * the following properties:
				 *
				 *   - source: The filename of the original source.
				 *   - line: The line number in the original source.  The line number
				 *     is 1-based.
				 *   - column: The column number in the original source.  The column
				 *     number is 0-based.
				 *
				 * and an object is returned with the following properties:
				 *
				 *   - line: The line number in the generated source, or null.  The
				 *     line number is 1-based.
				 *   - column: The column number in the generated source, or null.
				 *     The column number is 0-based.
				 */
				IndexedSourceMapConsumer.prototype.generatedPositionFor = function IndexedSourceMapConsumer_generatedPositionFor(
					aArgs,
				) {
					for (var i = 0; i < this._sections.length; i++) {
						var section = this._sections[i];

						// Only consider this section if the requested source is in the list of
						// sources of the consumer.
						if (section.consumer._findSourceIndex(util.getArg(aArgs, 'source')) === -1) {
							continue;
						}
						var generatedPosition = section.consumer.generatedPositionFor(aArgs);
						if (generatedPosition) {
							var ret = {
								line: generatedPosition.line + (section.generatedOffset.generatedLine - 1),
								column:
									generatedPosition.column +
									(section.generatedOffset.generatedLine === generatedPosition.line
										? section.generatedOffset.generatedColumn - 1
										: 0),
							};
							return ret;
						}
					}

					return {
						line: null,
						column: null,
					};
				};

				/**
				 * Parse the mappings in a string in to a data structure which we can easily
				 * query (the ordered arrays in the `this.__generatedMappings` and
				 * `this.__originalMappings` properties).
				 */
				IndexedSourceMapConsumer.prototype._parseMappings = function IndexedSourceMapConsumer_parseMappings(
					aStr,
					aSourceRoot,
				) {
					this.__generatedMappings = [];
					this.__originalMappings = [];
					for (var i = 0; i < this._sections.length; i++) {
						var section = this._sections[i];
						var sectionMappings = section.consumer._generatedMappings;
						for (var j = 0; j < sectionMappings.length; j++) {
							var mapping = sectionMappings[j];

							var source = section.consumer._sources.at(mapping.source);
							source = util.computeSourceURL(section.consumer.sourceRoot, source, this._sourceMapURL);
							this._sources.add(source);
							source = this._sources.indexOf(source);

							var name = null;
							if (mapping.name) {
								name = section.consumer._names.at(mapping.name);
								this._names.add(name);
								name = this._names.indexOf(name);
							}

							// The mappings coming from the consumer for the section have
							// generated positions relative to the start of the section, so we
							// need to offset them to be relative to the start of the concatenated
							// generated file.
							var adjustedMapping = {
								source: source,
								generatedLine: mapping.generatedLine + (section.generatedOffset.generatedLine - 1),
								generatedColumn:
									mapping.generatedColumn +
									(section.generatedOffset.generatedLine === mapping.generatedLine
										? section.generatedOffset.generatedColumn - 1
										: 0),
								originalLine: mapping.originalLine,
								originalColumn: mapping.originalColumn,
								name: name,
							};

							this.__generatedMappings.push(adjustedMapping);
							if (typeof adjustedMapping.originalLine === 'number') {
								this.__originalMappings.push(adjustedMapping);
							}
						}
					}

					quickSort(this.__generatedMappings, util.compareByGeneratedPositionsDeflated);
					quickSort(this.__originalMappings, util.compareByOriginalPositions);
				};

				exports.IndexedSourceMapConsumer = IndexedSourceMapConsumer;
			},
			{ './array-set': 46, './base64-vlq': 47, './binary-search': 49, './quick-sort': 51, './util': 55 },
		],
		53: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				var base64VLQ = require('./base64-vlq');
				var util = require('./util');
				var ArraySet = require('./array-set').ArraySet;
				var MappingList = require('./mapping-list').MappingList;

				/**
				 * An instance of the SourceMapGenerator represents a source map which is
				 * being built incrementally. You may pass an object with the following
				 * properties:
				 *
				 *   - file: The filename of the generated source.
				 *   - sourceRoot: A root for all relative URLs in this source map.
				 */
				function SourceMapGenerator(aArgs) {
					if (!aArgs) {
						aArgs = {};
					}
					this._file = util.getArg(aArgs, 'file', null);
					this._sourceRoot = util.getArg(aArgs, 'sourceRoot', null);
					this._skipValidation = util.getArg(aArgs, 'skipValidation', false);
					this._sources = new ArraySet();
					this._names = new ArraySet();
					this._mappings = new MappingList();
					this._sourcesContents = null;
				}

				SourceMapGenerator.prototype._version = 3;

				/**
				 * Creates a new SourceMapGenerator based on a SourceMapConsumer
				 *
				 * @param aSourceMapConsumer The SourceMap.
				 */
				SourceMapGenerator.fromSourceMap = function SourceMapGenerator_fromSourceMap(aSourceMapConsumer) {
					var sourceRoot = aSourceMapConsumer.sourceRoot;
					var generator = new SourceMapGenerator({
						file: aSourceMapConsumer.file,
						sourceRoot: sourceRoot,
					});
					aSourceMapConsumer.eachMapping(function (mapping) {
						var newMapping = {
							generated: {
								line: mapping.generatedLine,
								column: mapping.generatedColumn,
							},
						};

						if (mapping.source != null) {
							newMapping.source = mapping.source;
							if (sourceRoot != null) {
								newMapping.source = util.relative(sourceRoot, newMapping.source);
							}

							newMapping.original = {
								line: mapping.originalLine,
								column: mapping.originalColumn,
							};

							if (mapping.name != null) {
								newMapping.name = mapping.name;
							}
						}

						generator.addMapping(newMapping);
					});
					aSourceMapConsumer.sources.forEach(function (sourceFile) {
						var sourceRelative = sourceFile;
						if (sourceRoot !== null) {
							sourceRelative = util.relative(sourceRoot, sourceFile);
						}

						if (!generator._sources.has(sourceRelative)) {
							generator._sources.add(sourceRelative);
						}

						var content = aSourceMapConsumer.sourceContentFor(sourceFile);
						if (content != null) {
							generator.setSourceContent(sourceFile, content);
						}
					});
					return generator;
				};

				/**
				 * Add a single mapping from original source line and column to the generated
				 * source's line and column for this source map being created. The mapping
				 * object should have the following properties:
				 *
				 *   - generated: An object with the generated line and column positions.
				 *   - original: An object with the original line and column positions.
				 *   - source: The original source file (relative to the sourceRoot).
				 *   - name: An optional original token name for this mapping.
				 */
				SourceMapGenerator.prototype.addMapping = function SourceMapGenerator_addMapping(aArgs) {
					var generated = util.getArg(aArgs, 'generated');
					var original = util.getArg(aArgs, 'original', null);
					var source = util.getArg(aArgs, 'source', null);
					var name = util.getArg(aArgs, 'name', null);

					if (!this._skipValidation) {
						this._validateMapping(generated, original, source, name);
					}

					if (source != null) {
						source = String(source);
						if (!this._sources.has(source)) {
							this._sources.add(source);
						}
					}

					if (name != null) {
						name = String(name);
						if (!this._names.has(name)) {
							this._names.add(name);
						}
					}

					this._mappings.add({
						generatedLine: generated.line,
						generatedColumn: generated.column,
						originalLine: original != null && original.line,
						originalColumn: original != null && original.column,
						source: source,
						name: name,
					});
				};

				/**
				 * Set the source content for a source file.
				 */
				SourceMapGenerator.prototype.setSourceContent = function SourceMapGenerator_setSourceContent(
					aSourceFile,
					aSourceContent,
				) {
					var source = aSourceFile;
					if (this._sourceRoot != null) {
						source = util.relative(this._sourceRoot, source);
					}

					if (aSourceContent != null) {
						// Add the source content to the _sourcesContents map.
						// Create a new _sourcesContents map if the property is null.
						if (!this._sourcesContents) {
							this._sourcesContents = Object.create(null);
						}
						this._sourcesContents[util.toSetString(source)] = aSourceContent;
					} else if (this._sourcesContents) {
						// Remove the source file from the _sourcesContents map.
						// If the _sourcesContents map is empty, set the property to null.
						delete this._sourcesContents[util.toSetString(source)];
						if (Object.keys(this._sourcesContents).length === 0) {
							this._sourcesContents = null;
						}
					}
				};

				/**
				 * Applies the mappings of a sub-source-map for a specific source file to the
				 * source map being generated. Each mapping to the supplied source file is
				 * rewritten using the supplied source map. Note: The resolution for the
				 * resulting mappings is the minimium of this map and the supplied map.
				 *
				 * @param aSourceMapConsumer The source map to be applied.
				 * @param aSourceFile Optional. The filename of the source file.
				 *        If omitted, SourceMapConsumer's file property will be used.
				 * @param aSourceMapPath Optional. The dirname of the path to the source map
				 *        to be applied. If relative, it is relative to the SourceMapConsumer.
				 *        This parameter is needed when the two source maps aren't in the same
				 *        directory, and the source map to be applied contains relative source
				 *        paths. If so, those relative source paths need to be rewritten
				 *        relative to the SourceMapGenerator.
				 */
				SourceMapGenerator.prototype.applySourceMap = function SourceMapGenerator_applySourceMap(
					aSourceMapConsumer,
					aSourceFile,
					aSourceMapPath,
				) {
					var sourceFile = aSourceFile;
					// If aSourceFile is omitted, we will use the file property of the SourceMap
					if (aSourceFile == null) {
						if (aSourceMapConsumer.file == null) {
							throw new Error(
								'SourceMapGenerator.prototype.applySourceMap requires either an explicit source file, ' +
									'or the source map\'s "file" property. Both were omitted.',
							);
						}
						sourceFile = aSourceMapConsumer.file;
					}
					var sourceRoot = this._sourceRoot;
					// Make "sourceFile" relative if an absolute Url is passed.
					if (sourceRoot != null) {
						sourceFile = util.relative(sourceRoot, sourceFile);
					}
					// Applying the SourceMap can add and remove items from the sources and
					// the names array.
					var newSources = new ArraySet();
					var newNames = new ArraySet();

					// Find mappings for the "sourceFile"
					this._mappings.unsortedForEach(function (mapping) {
						if (mapping.source === sourceFile && mapping.originalLine != null) {
							// Check if it can be mapped by the source map, then update the mapping.
							var original = aSourceMapConsumer.originalPositionFor({
								line: mapping.originalLine,
								column: mapping.originalColumn,
							});
							if (original.source != null) {
								// Copy mapping
								mapping.source = original.source;
								if (aSourceMapPath != null) {
									mapping.source = util.join(aSourceMapPath, mapping.source);
								}
								if (sourceRoot != null) {
									mapping.source = util.relative(sourceRoot, mapping.source);
								}
								mapping.originalLine = original.line;
								mapping.originalColumn = original.column;
								if (original.name != null) {
									mapping.name = original.name;
								}
							}
						}

						var source = mapping.source;
						if (source != null && !newSources.has(source)) {
							newSources.add(source);
						}

						var name = mapping.name;
						if (name != null && !newNames.has(name)) {
							newNames.add(name);
						}
					}, this);
					this._sources = newSources;
					this._names = newNames;

					// Copy sourcesContents of applied map.
					aSourceMapConsumer.sources.forEach(function (sourceFile) {
						var content = aSourceMapConsumer.sourceContentFor(sourceFile);
						if (content != null) {
							if (aSourceMapPath != null) {
								sourceFile = util.join(aSourceMapPath, sourceFile);
							}
							if (sourceRoot != null) {
								sourceFile = util.relative(sourceRoot, sourceFile);
							}
							this.setSourceContent(sourceFile, content);
						}
					}, this);
				};

				/**
				 * A mapping can have one of the three levels of data:
				 *
				 *   1. Just the generated position.
				 *   2. The Generated position, original position, and original source.
				 *   3. Generated and original position, original source, as well as a name
				 *      token.
				 *
				 * To maintain consistency, we validate that any new mapping being added falls
				 * in to one of these categories.
				 */
				SourceMapGenerator.prototype._validateMapping = function SourceMapGenerator_validateMapping(
					aGenerated,
					aOriginal,
					aSource,
					aName,
				) {
					// When aOriginal is truthy but has empty values for .line and .column,
					// it is most likely a programmer error. In this case we throw a very
					// specific error message to try to guide them the right way.
					// For example: https://github.com/Polymer/polymer-bundler/pull/519
					if (aOriginal && typeof aOriginal.line !== 'number' && typeof aOriginal.column !== 'number') {
						throw new Error(
							'original.line and original.column are not numbers -- you probably meant to omit ' +
								'the original mapping entirely and only map the generated position. If so, pass ' +
								'null for the original mapping instead of an object with empty or null values.',
						);
					}

					if (
						aGenerated &&
						'line' in aGenerated &&
						'column' in aGenerated &&
						aGenerated.line > 0 &&
						aGenerated.column >= 0 &&
						!aOriginal &&
						!aSource &&
						!aName
					) {
						// Case 1.
						return;
					} else if (
						aGenerated &&
						'line' in aGenerated &&
						'column' in aGenerated &&
						aOriginal &&
						'line' in aOriginal &&
						'column' in aOriginal &&
						aGenerated.line > 0 &&
						aGenerated.column >= 0 &&
						aOriginal.line > 0 &&
						aOriginal.column >= 0 &&
						aSource
					) {
						// Cases 2 and 3.
						return;
					} else {
						throw new Error(
							'Invalid mapping: ' +
								JSON.stringify({
									generated: aGenerated,
									source: aSource,
									original: aOriginal,
									name: aName,
								}),
						);
					}
				};

				/**
				 * Serialize the accumulated mappings in to the stream of base 64 VLQs
				 * specified by the source map format.
				 */
				SourceMapGenerator.prototype._serializeMappings = function SourceMapGenerator_serializeMappings() {
					var previousGeneratedColumn = 0;
					var previousGeneratedLine = 1;
					var previousOriginalColumn = 0;
					var previousOriginalLine = 0;
					var previousName = 0;
					var previousSource = 0;
					var result = '';
					var next;
					var mapping;
					var nameIdx;
					var sourceIdx;

					var mappings = this._mappings.toArray();
					for (var i = 0, len = mappings.length; i < len; i++) {
						mapping = mappings[i];
						next = '';

						if (mapping.generatedLine !== previousGeneratedLine) {
							previousGeneratedColumn = 0;
							while (mapping.generatedLine !== previousGeneratedLine) {
								next += ';';
								previousGeneratedLine++;
							}
						} else {
							if (i > 0) {
								if (!util.compareByGeneratedPositionsInflated(mapping, mappings[i - 1])) {
									continue;
								}
								next += ',';
							}
						}

						next += base64VLQ.encode(mapping.generatedColumn - previousGeneratedColumn);
						previousGeneratedColumn = mapping.generatedColumn;

						if (mapping.source != null) {
							sourceIdx = this._sources.indexOf(mapping.source);
							next += base64VLQ.encode(sourceIdx - previousSource);
							previousSource = sourceIdx;

							// lines are stored 0-based in SourceMap spec version 3
							next += base64VLQ.encode(mapping.originalLine - 1 - previousOriginalLine);
							previousOriginalLine = mapping.originalLine - 1;

							next += base64VLQ.encode(mapping.originalColumn - previousOriginalColumn);
							previousOriginalColumn = mapping.originalColumn;

							if (mapping.name != null) {
								nameIdx = this._names.indexOf(mapping.name);
								next += base64VLQ.encode(nameIdx - previousName);
								previousName = nameIdx;
							}
						}

						result += next;
					}

					return result;
				};

				SourceMapGenerator.prototype._generateSourcesContent = function SourceMapGenerator_generateSourcesContent(
					aSources,
					aSourceRoot,
				) {
					return aSources.map(function (source) {
						if (!this._sourcesContents) {
							return null;
						}
						if (aSourceRoot != null) {
							source = util.relative(aSourceRoot, source);
						}
						var key = util.toSetString(source);
						return Object.prototype.hasOwnProperty.call(this._sourcesContents, key)
							? this._sourcesContents[key]
							: null;
					}, this);
				};

				/**
				 * Externalize the source map.
				 */
				SourceMapGenerator.prototype.toJSON = function SourceMapGenerator_toJSON() {
					var map = {
						version: this._version,
						sources: this._sources.toArray(),
						names: this._names.toArray(),
						mappings: this._serializeMappings(),
					};
					if (this._file != null) {
						map.file = this._file;
					}
					if (this._sourceRoot != null) {
						map.sourceRoot = this._sourceRoot;
					}
					if (this._sourcesContents) {
						map.sourcesContent = this._generateSourcesContent(map.sources, map.sourceRoot);
					}

					return map;
				};

				/**
				 * Render the source map being generated to a string.
				 */
				SourceMapGenerator.prototype.toString = function SourceMapGenerator_toString() {
					return JSON.stringify(this.toJSON());
				};

				exports.SourceMapGenerator = SourceMapGenerator;
			},
			{ './array-set': 46, './base64-vlq': 47, './mapping-list': 50, './util': 55 },
		],
		54: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				var SourceMapGenerator = require('./source-map-generator').SourceMapGenerator;
				var util = require('./util');

				// Matches a Windows-style `\r\n` newline or a `\n` newline used by all other
				// operating systems these days (capturing the result).
				var REGEX_NEWLINE = /(\r?\n)/;

				// Newline character code for charCodeAt() comparisons
				var NEWLINE_CODE = 10;

				// Private symbol for identifying `SourceNode`s when multiple versions of
				// the source-map library are loaded. This MUST NOT CHANGE across
				// versions!
				var isSourceNode = '$$$isSourceNode$$$';

				/**
				 * SourceNodes provide a way to abstract over interpolating/concatenating
				 * snippets of generated JavaScript source code while maintaining the line and
				 * column information associated with the original source code.
				 *
				 * @param aLine The original line number.
				 * @param aColumn The original column number.
				 * @param aSource The original source's filename.
				 * @param aChunks Optional. An array of strings which are snippets of
				 *        generated JS, or other SourceNodes.
				 * @param aName The original identifier.
				 */
				function SourceNode(aLine, aColumn, aSource, aChunks, aName) {
					this.children = [];
					this.sourceContents = {};
					this.line = aLine == null ? null : aLine;
					this.column = aColumn == null ? null : aColumn;
					this.source = aSource == null ? null : aSource;
					this.name = aName == null ? null : aName;
					this[isSourceNode] = true;
					if (aChunks != null) this.add(aChunks);
				}

				/**
				 * Creates a SourceNode from generated code and a SourceMapConsumer.
				 *
				 * @param aGeneratedCode The generated code
				 * @param aSourceMapConsumer The SourceMap for the generated code
				 * @param aRelativePath Optional. The path that relative sources in the
				 *        SourceMapConsumer should be relative to.
				 */
				SourceNode.fromStringWithSourceMap = function SourceNode_fromStringWithSourceMap(
					aGeneratedCode,
					aSourceMapConsumer,
					aRelativePath,
				) {
					// The SourceNode we want to fill with the generated code
					// and the SourceMap
					var node = new SourceNode();

					// All even indices of this array are one line of the generated code,
					// while all odd indices are the newlines between two adjacent lines
					// (since `REGEX_NEWLINE` captures its match).
					// Processed fragments are accessed by calling `shiftNextLine`.
					var remainingLines = aGeneratedCode.split(REGEX_NEWLINE);
					var remainingLinesIndex = 0;
					var shiftNextLine = function () {
						var lineContents = getNextLine();
						// The last line of a file might not have a newline.
						var newLine = getNextLine() || '';
						return lineContents + newLine;

						function getNextLine() {
							return remainingLinesIndex < remainingLines.length
								? remainingLines[remainingLinesIndex++]
								: undefined;
						}
					};

					// We need to remember the position of "remainingLines"
					var lastGeneratedLine = 1,
						lastGeneratedColumn = 0;

					// The generate SourceNodes we need a code range.
					// To extract it current and last mapping is used.
					// Here we store the last mapping.
					var lastMapping = null;

					aSourceMapConsumer.eachMapping(function (mapping) {
						if (lastMapping !== null) {
							// We add the code from "lastMapping" to "mapping":
							// First check if there is a new line in between.
							if (lastGeneratedLine < mapping.generatedLine) {
								// Associate first line with "lastMapping"
								addMappingWithCode(lastMapping, shiftNextLine());
								lastGeneratedLine++;
								lastGeneratedColumn = 0;
								// The remaining code is added without mapping
							} else {
								// There is no new line in between.
								// Associate the code between "lastGeneratedColumn" and
								// "mapping.generatedColumn" with "lastMapping"
								var nextLine = remainingLines[remainingLinesIndex] || '';
								var code = nextLine.substr(0, mapping.generatedColumn - lastGeneratedColumn);
								remainingLines[remainingLinesIndex] = nextLine.substr(
									mapping.generatedColumn - lastGeneratedColumn,
								);
								lastGeneratedColumn = mapping.generatedColumn;
								addMappingWithCode(lastMapping, code);
								// No more remaining code, continue
								lastMapping = mapping;
								return;
							}
						}
						// We add the generated code until the first mapping
						// to the SourceNode without any mapping.
						// Each line is added as separate string.
						while (lastGeneratedLine < mapping.generatedLine) {
							node.add(shiftNextLine());
							lastGeneratedLine++;
						}
						if (lastGeneratedColumn < mapping.generatedColumn) {
							var nextLine = remainingLines[remainingLinesIndex] || '';
							node.add(nextLine.substr(0, mapping.generatedColumn));
							remainingLines[remainingLinesIndex] = nextLine.substr(mapping.generatedColumn);
							lastGeneratedColumn = mapping.generatedColumn;
						}
						lastMapping = mapping;
					}, this);
					// We have processed all mappings.
					if (remainingLinesIndex < remainingLines.length) {
						if (lastMapping) {
							// Associate the remaining code in the current line with "lastMapping"
							addMappingWithCode(lastMapping, shiftNextLine());
						}
						// and add the remaining lines without any mapping
						node.add(remainingLines.splice(remainingLinesIndex).join(''));
					}

					// Copy sourcesContent into SourceNode
					aSourceMapConsumer.sources.forEach(function (sourceFile) {
						var content = aSourceMapConsumer.sourceContentFor(sourceFile);
						if (content != null) {
							if (aRelativePath != null) {
								sourceFile = util.join(aRelativePath, sourceFile);
							}
							node.setSourceContent(sourceFile, content);
						}
					});

					return node;

					function addMappingWithCode(mapping, code) {
						if (mapping === null || mapping.source === undefined) {
							node.add(code);
						} else {
							var source = aRelativePath ? util.join(aRelativePath, mapping.source) : mapping.source;
							node.add(
								new SourceNode(
									mapping.originalLine,
									mapping.originalColumn,
									source,
									code,
									mapping.name,
								),
							);
						}
					}
				};

				/**
				 * Add a chunk of generated JS to this source node.
				 *
				 * @param aChunk A string snippet of generated JS code, another instance of
				 *        SourceNode, or an array where each member is one of those things.
				 */
				SourceNode.prototype.add = function SourceNode_add(aChunk) {
					if (Array.isArray(aChunk)) {
						aChunk.forEach(function (chunk) {
							this.add(chunk);
						}, this);
					} else if (aChunk[isSourceNode] || typeof aChunk === 'string') {
						if (aChunk) {
							this.children.push(aChunk);
						}
					} else {
						throw new TypeError(
							'Expected a SourceNode, string, or an array of SourceNodes and strings. Got ' + aChunk,
						);
					}
					return this;
				};

				/**
				 * Add a chunk of generated JS to the beginning of this source node.
				 *
				 * @param aChunk A string snippet of generated JS code, another instance of
				 *        SourceNode, or an array where each member is one of those things.
				 */
				SourceNode.prototype.prepend = function SourceNode_prepend(aChunk) {
					if (Array.isArray(aChunk)) {
						for (var i = aChunk.length - 1; i >= 0; i--) {
							this.prepend(aChunk[i]);
						}
					} else if (aChunk[isSourceNode] || typeof aChunk === 'string') {
						this.children.unshift(aChunk);
					} else {
						throw new TypeError(
							'Expected a SourceNode, string, or an array of SourceNodes and strings. Got ' + aChunk,
						);
					}
					return this;
				};

				/**
				 * Walk over the tree of JS snippets in this node and its children. The
				 * walking function is called once for each snippet of JS and is passed that
				 * snippet and the its original associated source's line/column location.
				 *
				 * @param aFn The traversal function.
				 */
				SourceNode.prototype.walk = function SourceNode_walk(aFn) {
					var chunk;
					for (var i = 0, len = this.children.length; i < len; i++) {
						chunk = this.children[i];
						if (chunk[isSourceNode]) {
							chunk.walk(aFn);
						} else {
							if (chunk !== '') {
								aFn(chunk, {
									source: this.source,
									line: this.line,
									column: this.column,
									name: this.name,
								});
							}
						}
					}
				};

				/**
				 * Like `String.prototype.join` except for SourceNodes. Inserts `aStr` between
				 * each of `this.children`.
				 *
				 * @param aSep The separator.
				 */
				SourceNode.prototype.join = function SourceNode_join(aSep) {
					var newChildren;
					var i;
					var len = this.children.length;
					if (len > 0) {
						newChildren = [];
						for (i = 0; i < len - 1; i++) {
							newChildren.push(this.children[i]);
							newChildren.push(aSep);
						}
						newChildren.push(this.children[i]);
						this.children = newChildren;
					}
					return this;
				};

				/**
				 * Call String.prototype.replace on the very right-most source snippet. Useful
				 * for trimming whitespace from the end of a source node, etc.
				 *
				 * @param aPattern The pattern to replace.
				 * @param aReplacement The thing to replace the pattern with.
				 */
				SourceNode.prototype.replaceRight = function SourceNode_replaceRight(aPattern, aReplacement) {
					var lastChild = this.children[this.children.length - 1];
					if (lastChild[isSourceNode]) {
						lastChild.replaceRight(aPattern, aReplacement);
					} else if (typeof lastChild === 'string') {
						this.children[this.children.length - 1] = lastChild.replace(aPattern, aReplacement);
					} else {
						this.children.push(''.replace(aPattern, aReplacement));
					}
					return this;
				};

				/**
				 * Set the source content for a source file. This will be added to the SourceMapGenerator
				 * in the sourcesContent field.
				 *
				 * @param aSourceFile The filename of the source file
				 * @param aSourceContent The content of the source file
				 */
				SourceNode.prototype.setSourceContent = function SourceNode_setSourceContent(
					aSourceFile,
					aSourceContent,
				) {
					this.sourceContents[util.toSetString(aSourceFile)] = aSourceContent;
				};

				/**
				 * Walk over the tree of SourceNodes. The walking function is called for each
				 * source file content and is passed the filename and source content.
				 *
				 * @param aFn The traversal function.
				 */
				SourceNode.prototype.walkSourceContents = function SourceNode_walkSourceContents(aFn) {
					for (var i = 0, len = this.children.length; i < len; i++) {
						if (this.children[i][isSourceNode]) {
							this.children[i].walkSourceContents(aFn);
						}
					}

					var sources = Object.keys(this.sourceContents);
					for (var i = 0, len = sources.length; i < len; i++) {
						aFn(util.fromSetString(sources[i]), this.sourceContents[sources[i]]);
					}
				};

				/**
				 * Return the string representation of this source node. Walks over the tree
				 * and concatenates all the various snippets together to one string.
				 */
				SourceNode.prototype.toString = function SourceNode_toString() {
					var str = '';
					this.walk(function (chunk) {
						str += chunk;
					});
					return str;
				};

				/**
				 * Returns the string representation of this source node along with a source
				 * map.
				 */
				SourceNode.prototype.toStringWithSourceMap = function SourceNode_toStringWithSourceMap(aArgs) {
					var generated = {
						code: '',
						line: 1,
						column: 0,
					};
					var map = new SourceMapGenerator(aArgs);
					var sourceMappingActive = false;
					var lastOriginalSource = null;
					var lastOriginalLine = null;
					var lastOriginalColumn = null;
					var lastOriginalName = null;
					this.walk(function (chunk, original) {
						generated.code += chunk;
						if (original.source !== null && original.line !== null && original.column !== null) {
							if (
								lastOriginalSource !== original.source ||
								lastOriginalLine !== original.line ||
								lastOriginalColumn !== original.column ||
								lastOriginalName !== original.name
							) {
								map.addMapping({
									source: original.source,
									original: {
										line: original.line,
										column: original.column,
									},
									generated: {
										line: generated.line,
										column: generated.column,
									},
									name: original.name,
								});
							}
							lastOriginalSource = original.source;
							lastOriginalLine = original.line;
							lastOriginalColumn = original.column;
							lastOriginalName = original.name;
							sourceMappingActive = true;
						} else if (sourceMappingActive) {
							map.addMapping({
								generated: {
									line: generated.line,
									column: generated.column,
								},
							});
							lastOriginalSource = null;
							sourceMappingActive = false;
						}
						for (var idx = 0, length = chunk.length; idx < length; idx++) {
							if (chunk.charCodeAt(idx) === NEWLINE_CODE) {
								generated.line++;
								generated.column = 0;
								// Mappings end at eol
								if (idx + 1 === length) {
									lastOriginalSource = null;
									sourceMappingActive = false;
								} else if (sourceMappingActive) {
									map.addMapping({
										source: original.source,
										original: {
											line: original.line,
											column: original.column,
										},
										generated: {
											line: generated.line,
											column: generated.column,
										},
										name: original.name,
									});
								}
							} else {
								generated.column++;
							}
						}
					});
					this.walkSourceContents(function (sourceFile, sourceContent) {
						map.setSourceContent(sourceFile, sourceContent);
					});

					return { code: generated.code, map: map };
				};

				exports.SourceNode = SourceNode;
			},
			{ './source-map-generator': 53, './util': 55 },
		],
		55: [
			function (require, module, exports) {
				/* -*- Mode: js; js-indent-level: 2; -*- */
				/*
				 * Copyright 2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */

				/**
				 * This is a helper function for getting values from parameter/options
				 * objects.
				 *
				 * @param args The object we are extracting values from
				 * @param name The name of the property we are getting.
				 * @param defaultValue An optional value to return if the property is missing
				 * from the object. If this is not specified and the property is missing, an
				 * error will be thrown.
				 */
				function getArg(aArgs, aName, aDefaultValue) {
					if (aName in aArgs) {
						return aArgs[aName];
					} else if (arguments.length === 3) {
						return aDefaultValue;
					} else {
						throw new Error('"' + aName + '" is a required argument.');
					}
				}
				exports.getArg = getArg;

				var urlRegexp = /^(?:([\w+\-.]+):)?\/\/(?:(\w+:\w+)@)?([\w.-]*)(?::(\d+))?(.*)$/;
				var dataUrlRegexp = /^data:.+\,.+$/;

				function urlParse(aUrl) {
					var match = aUrl.match(urlRegexp);
					if (!match) {
						return null;
					}
					return {
						scheme: match[1],
						auth: match[2],
						host: match[3],
						port: match[4],
						path: match[5],
					};
				}
				exports.urlParse = urlParse;

				function urlGenerate(aParsedUrl) {
					var url = '';
					if (aParsedUrl.scheme) {
						url += aParsedUrl.scheme + ':';
					}
					url += '//';
					if (aParsedUrl.auth) {
						url += aParsedUrl.auth + '@';
					}
					if (aParsedUrl.host) {
						url += aParsedUrl.host;
					}
					if (aParsedUrl.port) {
						url += ':' + aParsedUrl.port;
					}
					if (aParsedUrl.path) {
						url += aParsedUrl.path;
					}
					return url;
				}
				exports.urlGenerate = urlGenerate;

				/**
				 * Normalizes a path, or the path portion of a URL:
				 *
				 * - Replaces consecutive slashes with one slash.
				 * - Removes unnecessary '.' parts.
				 * - Removes unnecessary '<dir>/..' parts.
				 *
				 * Based on code in the Node.js 'path' core module.
				 *
				 * @param aPath The path or url to normalize.
				 */
				function normalize(aPath) {
					var path = aPath;
					var url = urlParse(aPath);
					if (url) {
						if (!url.path) {
							return aPath;
						}
						path = url.path;
					}
					var isAbsolute = exports.isAbsolute(path);

					var parts = path.split(/\/+/);
					for (var part, up = 0, i = parts.length - 1; i >= 0; i--) {
						part = parts[i];
						if (part === '.') {
							parts.splice(i, 1);
						} else if (part === '..') {
							up++;
						} else if (up > 0) {
							if (part === '') {
								// The first part is blank if the path is absolute. Trying to go
								// above the root is a no-op. Therefore we can remove all '..' parts
								// directly after the root.
								parts.splice(i + 1, up);
								up = 0;
							} else {
								parts.splice(i, 2);
								up--;
							}
						}
					}
					path = parts.join('/');

					if (path === '') {
						path = isAbsolute ? '/' : '.';
					}

					if (url) {
						url.path = path;
						return urlGenerate(url);
					}
					return path;
				}
				exports.normalize = normalize;

				/**
				 * Joins two paths/URLs.
				 *
				 * @param aRoot The root path or URL.
				 * @param aPath The path or URL to be joined with the root.
				 *
				 * - If aPath is a URL or a data URI, aPath is returned, unless aPath is a
				 *   scheme-relative URL: Then the scheme of aRoot, if any, is prepended
				 *   first.
				 * - Otherwise aPath is a path. If aRoot is a URL, then its path portion
				 *   is updated with the result and aRoot is returned. Otherwise the result
				 *   is returned.
				 *   - If aPath is absolute, the result is aPath.
				 *   - Otherwise the two paths are joined with a slash.
				 * - Joining for example 'http://' and 'www.example.com' is also supported.
				 */
				function join(aRoot, aPath) {
					if (aRoot === '') {
						aRoot = '.';
					}
					if (aPath === '') {
						aPath = '.';
					}
					var aPathUrl = urlParse(aPath);
					var aRootUrl = urlParse(aRoot);
					if (aRootUrl) {
						aRoot = aRootUrl.path || '/';
					}

					// `join(foo, '//www.example.org')`
					if (aPathUrl && !aPathUrl.scheme) {
						if (aRootUrl) {
							aPathUrl.scheme = aRootUrl.scheme;
						}
						return urlGenerate(aPathUrl);
					}

					if (aPathUrl || aPath.match(dataUrlRegexp)) {
						return aPath;
					}

					// `join('http://', 'www.example.com')`
					if (aRootUrl && !aRootUrl.host && !aRootUrl.path) {
						aRootUrl.host = aPath;
						return urlGenerate(aRootUrl);
					}

					var joined = aPath.charAt(0) === '/' ? aPath : normalize(aRoot.replace(/\/+$/, '') + '/' + aPath);

					if (aRootUrl) {
						aRootUrl.path = joined;
						return urlGenerate(aRootUrl);
					}
					return joined;
				}
				exports.join = join;

				exports.isAbsolute = function (aPath) {
					return aPath.charAt(0) === '/' || urlRegexp.test(aPath);
				};

				/**
				 * Make a path relative to a URL or another path.
				 *
				 * @param aRoot The root path or URL.
				 * @param aPath The path or URL to be made relative to aRoot.
				 */
				function relative(aRoot, aPath) {
					if (aRoot === '') {
						aRoot = '.';
					}

					aRoot = aRoot.replace(/\/$/, '');

					// It is possible for the path to be above the root. In this case, simply
					// checking whether the root is a prefix of the path won't work. Instead, we
					// need to remove components from the root one by one, until either we find
					// a prefix that fits, or we run out of components to remove.
					var level = 0;
					while (aPath.indexOf(aRoot + '/') !== 0) {
						var index = aRoot.lastIndexOf('/');
						if (index < 0) {
							return aPath;
						}

						// If the only part of the root that is left is the scheme (i.e. http://,
						// file:///, etc.), one or more slashes (/), or simply nothing at all, we
						// have exhausted all components, so the path is not relative to the root.
						aRoot = aRoot.slice(0, index);
						if (aRoot.match(/^([^\/]+:\/)?\/*$/)) {
							return aPath;
						}

						++level;
					}

					// Make sure we add a "../" for each component we removed from the root.
					return Array(level + 1).join('../') + aPath.substr(aRoot.length + 1);
				}
				exports.relative = relative;

				var supportsNullProto = (function () {
					var obj = Object.create(null);
					return !('__proto__' in obj);
				})();

				function identity(s) {
					return s;
				}

				/**
				 * Because behavior goes wacky when you set `__proto__` on objects, we
				 * have to prefix all the strings in our set with an arbitrary character.
				 *
				 * See https://github.com/mozilla/source-map/pull/31 and
				 * https://github.com/mozilla/source-map/issues/30
				 *
				 * @param String aStr
				 */
				function toSetString(aStr) {
					if (isProtoString(aStr)) {
						return '$' + aStr;
					}

					return aStr;
				}
				exports.toSetString = supportsNullProto ? identity : toSetString;

				function fromSetString(aStr) {
					if (isProtoString(aStr)) {
						return aStr.slice(1);
					}

					return aStr;
				}
				exports.fromSetString = supportsNullProto ? identity : fromSetString;

				function isProtoString(s) {
					if (!s) {
						return false;
					}

					var length = s.length;

					if (length < 9 /* "__proto__".length */) {
						return false;
					}

					if (
						s.charCodeAt(length - 1) !== 95 /* '_' */ ||
						s.charCodeAt(length - 2) !== 95 /* '_' */ ||
						s.charCodeAt(length - 3) !== 111 /* 'o' */ ||
						s.charCodeAt(length - 4) !== 116 /* 't' */ ||
						s.charCodeAt(length - 5) !== 111 /* 'o' */ ||
						s.charCodeAt(length - 6) !== 114 /* 'r' */ ||
						s.charCodeAt(length - 7) !== 112 /* 'p' */ ||
						s.charCodeAt(length - 8) !== 95 /* '_' */ ||
						s.charCodeAt(length - 9) !== 95 /* '_' */
					) {
						return false;
					}

					for (var i = length - 10; i >= 0; i--) {
						if (s.charCodeAt(i) !== 36 /* '$' */) {
							return false;
						}
					}

					return true;
				}

				/**
				 * Comparator between two mappings where the original positions are compared.
				 *
				 * Optionally pass in `true` as `onlyCompareGenerated` to consider two
				 * mappings with the same original source/line/column, but different generated
				 * line and column the same. Useful when searching for a mapping with a
				 * stubbed out mapping.
				 */
				function compareByOriginalPositions(mappingA, mappingB, onlyCompareOriginal) {
					var cmp = strcmp(mappingA.source, mappingB.source);
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.originalLine - mappingB.originalLine;
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.originalColumn - mappingB.originalColumn;
					if (cmp !== 0 || onlyCompareOriginal) {
						return cmp;
					}

					cmp = mappingA.generatedColumn - mappingB.generatedColumn;
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.generatedLine - mappingB.generatedLine;
					if (cmp !== 0) {
						return cmp;
					}

					return strcmp(mappingA.name, mappingB.name);
				}
				exports.compareByOriginalPositions = compareByOriginalPositions;

				/**
				 * Comparator between two mappings with deflated source and name indices where
				 * the generated positions are compared.
				 *
				 * Optionally pass in `true` as `onlyCompareGenerated` to consider two
				 * mappings with the same generated line and column, but different
				 * source/name/original line and column the same. Useful when searching for a
				 * mapping with a stubbed out mapping.
				 */
				function compareByGeneratedPositionsDeflated(mappingA, mappingB, onlyCompareGenerated) {
					var cmp = mappingA.generatedLine - mappingB.generatedLine;
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.generatedColumn - mappingB.generatedColumn;
					if (cmp !== 0 || onlyCompareGenerated) {
						return cmp;
					}

					cmp = strcmp(mappingA.source, mappingB.source);
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.originalLine - mappingB.originalLine;
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.originalColumn - mappingB.originalColumn;
					if (cmp !== 0) {
						return cmp;
					}

					return strcmp(mappingA.name, mappingB.name);
				}
				exports.compareByGeneratedPositionsDeflated = compareByGeneratedPositionsDeflated;

				function strcmp(aStr1, aStr2) {
					if (aStr1 === aStr2) {
						return 0;
					}

					if (aStr1 === null) {
						return 1; // aStr2 !== null
					}

					if (aStr2 === null) {
						return -1; // aStr1 !== null
					}

					if (aStr1 > aStr2) {
						return 1;
					}

					return -1;
				}

				/**
				 * Comparator between two mappings with inflated source and name strings where
				 * the generated positions are compared.
				 */
				function compareByGeneratedPositionsInflated(mappingA, mappingB) {
					var cmp = mappingA.generatedLine - mappingB.generatedLine;
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.generatedColumn - mappingB.generatedColumn;
					if (cmp !== 0) {
						return cmp;
					}

					cmp = strcmp(mappingA.source, mappingB.source);
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.originalLine - mappingB.originalLine;
					if (cmp !== 0) {
						return cmp;
					}

					cmp = mappingA.originalColumn - mappingB.originalColumn;
					if (cmp !== 0) {
						return cmp;
					}

					return strcmp(mappingA.name, mappingB.name);
				}
				exports.compareByGeneratedPositionsInflated = compareByGeneratedPositionsInflated;

				/**
				 * Strip any JSON XSSI avoidance prefix from the string (as documented
				 * in the source maps specification), and then parse the string as
				 * JSON.
				 */
				function parseSourceMapInput(str) {
					return JSON.parse(str.replace(/^\)]}'[^\n]*\n/, ''));
				}
				exports.parseSourceMapInput = parseSourceMapInput;

				/**
				 * Compute the URL of a source given the the source root, the source's
				 * URL, and the source map's URL.
				 */
				function computeSourceURL(sourceRoot, sourceURL, sourceMapURL) {
					sourceURL = sourceURL || '';

					if (sourceRoot) {
						// This follows what Chrome does.
						if (sourceRoot[sourceRoot.length - 1] !== '/' && sourceURL[0] !== '/') {
							sourceRoot += '/';
						}
						// The spec says:
						//   Line 4: An optional source root, useful for relocating source
						//   files on a server or removing repeated values in the
						//   “sources” entry.  This value is prepended to the individual
						//   entries in the “source” field.
						sourceURL = sourceRoot + sourceURL;
					}

					// Historically, SourceMapConsumer did not take the sourceMapURL as
					// a parameter.  This mode is still somewhat supported, which is why
					// this code block is conditional.  However, it's preferable to pass
					// the source map URL to SourceMapConsumer, so that this function
					// can implement the source URL resolution algorithm as outlined in
					// the spec.  This block is basically the equivalent of:
					//    new URL(sourceURL, sourceMapURL).toString()
					// ... except it avoids using URL, which wasn't available in the
					// older releases of node still supported by this library.
					//
					// The spec says:
					//   If the sources are not absolute URLs after prepending of the
					//   “sourceRoot”, the sources are resolved relative to the
					//   SourceMap (like resolving script src in a html document).
					if (sourceMapURL) {
						var parsed = urlParse(sourceMapURL);
						if (!parsed) {
							throw new Error('sourceMapURL could not be parsed');
						}
						if (parsed.path) {
							// Strip the last path component, but keep the "/".
							var index = parsed.path.lastIndexOf('/');
							if (index >= 0) {
								parsed.path = parsed.path.substring(0, index + 1);
							}
						}
						sourceURL = join(urlGenerate(parsed), sourceURL);
					}

					return normalize(sourceURL);
				}
				exports.computeSourceURL = computeSourceURL;
			},
			{},
		],
		56: [
			function (require, module, exports) {
				/*
				 * Copyright 2009-2011 Mozilla Foundation and contributors
				 * Licensed under the New BSD license. See LICENSE.txt or:
				 * http://opensource.org/licenses/BSD-3-Clause
				 */
				exports.SourceMapGenerator = require('./lib/source-map-generator').SourceMapGenerator;
				exports.SourceMapConsumer = require('./lib/source-map-consumer').SourceMapConsumer;
				exports.SourceNode = require('./lib/source-node').SourceNode;
			},
			{ './lib/source-map-consumer': 52, './lib/source-map-generator': 53, './lib/source-node': 54 },
		],
	},
	{},
	[13],
);
