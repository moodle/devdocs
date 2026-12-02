/**
 * Copyright (c) Moodle Pty Ltd.
 *
 * Moodle is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Moodle is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with Moodle.  If not, see <http://www.gnu.org/licenses/>.
 */

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

jest.useFakeTimers().setSystemTime(new Date('2026-12-02T12:00:00Z'));
const releases = require('../../utils/SupportedReleases');
const LTSSummary = require('./index').default;

describe('LTSSummary', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    afterAll(() => {
        jest.useRealTimers();
    });

    const version = (name, releaseDate, generalEndDate, overrides = {}) => ({
        name,
        releaseDate,
        generalEndDate,
        securityEndDate: '2035-01-01',
        isLTS: true,
        ...overrides,
    });

    it('shows the latest generally supported LTS and the earliest future LTS', () => {
        jest.spyOn(releases, 'getAllVersions').mockReturnValue([
            version('7.0', '2030-01-01', '2031-01-01'),
            version('4.5', '2024-01-01', '2025-01-01'),
            version('5.3', '2026-01-01', '2027-01-01'),
            version('6.0', '2028-01-01', '2029-01-01'),
            version('5.2', '2025-01-01', '2027-01-01'),
        ]);

        const html = renderToStaticMarkup(React.createElement(LTSSummary));
        expect(html).toContain('version is Moodle 5.3.');
        expect(html).toContain('The next LTS version will be Moodle 6.0.');
        expect(html).not.toContain('4.5');
    });

    it('omits the next sentence when no future LTS is known', () => {
        jest.spyOn(releases, 'getAllVersions').mockReturnValue([
            version('5.3', '2026-01-01', '2027-01-01'),
            version('6.0', '2028-01-01', '2029-01-01', { isLTS: false }),
        ]);

        const html = renderToStaticMarkup(React.createElement(LTSSummary));
        expect(html).toContain('version is Moodle 5.3.');
        expect(html).not.toContain('next LTS');
    });

    it('omits a security-only LTS while still showing a future LTS', () => {
        jest.spyOn(releases, 'getAllVersions').mockReturnValue([
            version('5.3', '2025-01-01', '2026-01-01'),
            version('6.0', '2028-01-01', '2029-01-01'),
        ]);

        const html = renderToStaticMarkup(React.createElement(LTSSummary));
        expect(html).not.toContain('5.3');
        expect(html).toContain('long-term support release (LTS)</a> version will be Moodle 6.0.');
    });

    it('renders nothing when no current or future LTS is known', () => {
        jest.spyOn(releases, 'getAllVersions').mockReturnValue([
            version('5.3', '2025-01-01', '2026-01-01'),
            version('6.0', '2028-01-01', '2029-01-01', { hidden: true }),
        ]);

        expect(renderToStaticMarkup(React.createElement(LTSSummary))).toBe('');
    });
});
