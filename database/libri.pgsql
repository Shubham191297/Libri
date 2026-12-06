--
-- PostgreSQL database dump
--

\restrict gSNHBvMIAeRYK03ZnjWLknPKiSteualpgO5ujnBHmpFUwEKAtQclAqbTi1C8s0D

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: books; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.books (
    book_id bigint NOT NULL,
    title character varying(255) NOT NULL,
    author character varying(255) NOT NULL,
    category character varying(100),
    isbn character varying(20) NOT NULL,
    description text,
    cover_url text,
    publisher character varying(255),
    publication_year integer,
    book_language character varying(50),
    edition character varying(50),
    total_pages integer,
    price numeric(10,2) NOT NULL,
    stock integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: books_book_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.books ALTER COLUMN book_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.books_book_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: borrowings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.borrowings (
    borrowing_id bigint NOT NULL,
    user_id bigint NOT NULL,
    book_id bigint NOT NULL,
    borrow_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    due_date timestamp without time zone NOT NULL,
    return_date timestamp without time zone,
    status character varying(20) DEFAULT 'borrowed'::character varying NOT NULL,
    fine_amount numeric(10,2) DEFAULT 0.00 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT borrowings_status_check CHECK (((status)::text = ANY ((ARRAY['borrowed'::character varying, 'returned'::character varying])::text[]))),
    CONSTRAINT due_date_after_borrow_date CHECK ((due_date > borrow_date)),
    CONSTRAINT nonnegative_fine CHECK ((fine_amount >= (0)::numeric))
);


--
-- Name: borrowings_borrowing_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.borrowings ALTER COLUMN borrowing_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.borrowings_borrowing_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    order_item_id bigint NOT NULL,
    order_id bigint NOT NULL,
    book_id bigint NOT NULL,
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    subtotal numeric(10,2) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT nonnegative_subtotal CHECK ((subtotal >= (0)::numeric)),
    CONSTRAINT nonnegative_unit_price CHECK ((unit_price >= (0)::numeric)),
    CONSTRAINT positive_quantity CHECK ((quantity > 0))
);


--
-- Name: order_items_order_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.order_items ALTER COLUMN order_item_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.order_items_order_item_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    order_id bigint NOT NULL,
    user_id bigint NOT NULL,
    order_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    total_amount numeric(10,2) DEFAULT 0.00 NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    payment_status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    razorpay_order_id character varying(100),
    razorpay_payment_id character varying(100),
    CONSTRAINT nonnegative_order_amount CHECK ((total_amount >= (0)::numeric)),
    CONSTRAINT orders_payment_status_check CHECK (((payment_status)::text = ANY ((ARRAY['pending'::character varying, 'paid'::character varying, 'failed'::character varying, 'refunded'::character varying])::text[]))),
    CONSTRAINT orders_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[])))
);


--
-- Name: orders_order_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.orders ALTER COLUMN order_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.orders_order_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: subscription_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subscription_plans (
    plan_id bigint NOT NULL,
    plan_name character varying(100) NOT NULL,
    description text,
    price numeric(10,2) DEFAULT 0.00 NOT NULL,
    max_books integer NOT NULL,
    duration_days integer NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT nonnegative_plan_price CHECK ((price >= (0)::numeric)),
    CONSTRAINT positive_duration CHECK ((duration_days > 0)),
    CONSTRAINT positive_max_books CHECK ((max_books > 0))
);


--
-- Name: subscription_plans_plan_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.subscription_plans ALTER COLUMN plan_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.subscription_plans_plan_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subscriptions (
    subscription_id bigint NOT NULL,
    user_id bigint NOT NULL,
    plan_id bigint NOT NULL,
    start_date date DEFAULT CURRENT_DATE NOT NULL,
    end_date date NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    amount_paid numeric(10,2) DEFAULT 0.00 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT nonnegative_amount_paid CHECK ((amount_paid >= (0)::numeric)),
    CONSTRAINT subscriptions_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'expired'::character varying, 'cancelled'::character varying])::text[]))),
    CONSTRAINT valid_subscription_dates CHECK ((end_date >= start_date))
);


--
-- Name: subscriptions_subscription_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.subscriptions ALTER COLUMN subscription_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.subscriptions_subscription_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id bigint NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(200),
    password_hash text NOT NULL,
    phone character varying(20),
    role character varying(20) DEFAULT 'member'::character varying NOT NULL,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.users ALTER COLUMN user_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: books; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.books (book_id, title, author, category, isbn, description, cover_url, publisher, publication_year, book_language, edition, total_pages, price, stock, is_active, created_at, updated_at) FROM stdin;
1	Can't Hurt Me	David Goggins	Self Development	9781544512280	A memoir about mental toughness, discipline and overcoming limitations.	https://covers.openlibrary.org/b/isbn/9781544512280-L.jpg	Lioncrest Publishing	2018	English	Paperback	364	499.00	8	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
2	Deep Work	Cal Newport	Productivity	9781455586691	Explores focused work and improving productivity in a distracted world.	https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg	Grand Central Publishing	2016	English	Paperback	304	399.00	6	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
5	Sapiens	Yuval Noah Harari	History	9780062316097	Explores the history and development of humankind.	https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg	Harper	2015	English	Paperback	464	599.00	5	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
7	Thinking, Fast and Slow	Daniel Kahneman	Psychology	9780374533557	Explores two systems of thinking and how they influence human decisions.	https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg	Farrar, Straus and Giroux	2011	English	Paperback	512	499.00	7	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
13	The Innovators	Walter Isaacson	Technology	9781476708690	Explores the people and ideas behind the digital revolution.	https://covers.openlibrary.org/b/isbn/9781476708690-L.jpg	Simon & Schuster	2014	English	Hardcover	560	599.00	5	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
8	Meditations	Marcus Aurelius	Philosophy	9780812968255	A collection of philosophical reflections on life, discipline and virtue.	https://covers.openlibrary.org/b/isbn/9780812968255-L.jpg	Modern Library	2002	English	Paperback	256	250.00	8	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
3	Rework	Jason Fried and David Heinemeier Hansson	Business	9780307463746	Challenges traditional business practices and offers a simpler approach.	https://covers.openlibrary.org/b/isbn/9780307463746-L.jpg	Crown Business	2010	English	Paperback	288	299.00	8	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
16	The Subtle Art of Not Giving a F*ck	Mark Manson	Self Development	9780062457714	Explores values, priorities and a different approach to personal growth.	https://covers.openlibrary.org/b/isbn/9780062457714-L.jpg	HarperOne	2016	English	Hardcover	224	320.00	7	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
6	Cosmos	Carl Sagan	Science	9780345539434	Explores the universe, astronomy and humanity's place in the cosmos.	https://covers.openlibrary.org/b/isbn/9780345539434-L.jpg	Ballantine Books	1980	English	Paperback	432	550.00	3	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
14	Tools of Titans	Tim Ferriss	Self Development	9781328683786	Collects lessons, routines and insights from successful people.	https://covers.openlibrary.org/b/isbn/9781328683786-L.jpg	Houghton Mifflin Harcourt	2016	English	Hardcover	736	650.00	3	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
9	Shoe Dog	Phil Knight	Biography	9781501135927	The memoir of Nike founder Phil Knight and the journey of building Nike.	https://covers.openlibrary.org/b/isbn/9781501135927-L.jpg	Scribner	2016	English	Paperback	400	399.00	4	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
4	Atomic Habits	James Clear	Self Development	9780735211292	Explains how small habits can lead to remarkable long-term improvements.	https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg	Avery	2018	English	Hardcover	320	449.00	10	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
12	The Psychology of Money	Morgan Housel	Finance	9780857197689	Explores the relationship between human behaviour and financial decisions.	https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg	Harriman House	2020	English	Paperback	256	349.00	9	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
15	Harry Potter and the Philosopher's Stone	J.K. Rowling	Fantasy	9780590353427	The first Harry Potter novel, introducing Harry and the wizarding world.	https://covers.openlibrary.org/b/isbn/9780590353427-L.jpg	Scholastic	1998	English	Paperback	320	399.00	6	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
11	Man's Search for Meaning	Viktor E. Frankl	Psychology	9780807014271	Reflects on finding meaning and purpose even in extreme circumstances.	https://covers.openlibrary.org/b/isbn/9780807014271-L.jpg	Beacon Press	2006	English	Paperback	184	299.00	11	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
10	12 Rules for Life	Jordan B. Peterson	Self Development	9780345816023	Explores twelve principles for living a meaningful and responsible life.	https://covers.openlibrary.org/b/isbn/9780345816023-L.jpg	Random House Canada	2018	English	Hardcover	409	450.00	7	t	2026-12-02 13:44:13.43032	2026-12-02 13:44:13.43032
\.


--
-- Data for Name: borrowings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.borrowings (borrowing_id, user_id, book_id, borrow_date, due_date, return_date, status, fine_amount, created_at, updated_at) FROM stdin;
10	4	9	2026-12-05 19:07:41.692314	2026-12-19 19:07:41.692314	\N	borrowed	0.00	2026-12-05 19:07:41.66788	2026-12-05 19:07:41.66788
11	4	9	2026-12-05 19:08:03.920943	2026-12-19 19:08:03.920943	\N	borrowed	0.00	2026-12-05 19:08:03.91742	2026-12-05 19:08:03.91742
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (order_item_id, order_id, book_id, quantity, unit_price, subtotal, created_at) FROM stdin;
8	8	15	1	399.00	399.00	2026-12-05 17:59:01.067051
9	9	10	1	450.00	450.00	2026-12-05 18:27:34.037548
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (order_id, user_id, order_date, total_amount, status, payment_status, created_at, updated_at, razorpay_order_id, razorpay_payment_id) FROM stdin;
8	4	2026-12-05 17:59:01.067051	399.00	completed	paid	2026-12-05 17:59:01.067051	2026-12-05 17:59:01.067051	order_U8MjAxTlj90Jtn	pay_U8MkKURqsehvfj
9	4	2026-12-05 18:27:34.037548	450.00	completed	paid	2026-12-05 18:27:34.037548	2026-12-05 18:27:34.037548	order_U8NDF7uhHudPQw	pay_U8NEQdKcPkPuo3
\.


--
-- Data for Name: subscription_plans; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subscription_plans (plan_id, plan_name, description, price, max_books, duration_days, is_active, created_at, updated_at) FROM stdin;
1	Basic	Borrow up to 2 books at a time.	99.00	2	30	t	2026-12-02 14:42:55.739569	2026-12-02 14:42:55.739569
2	Standard	Borrow up to 5 books at a time.	199.00	5	30	t	2026-12-02 14:42:55.739569	2026-12-02 14:42:55.739569
3	Premium	Borrow up to 10 books at a time.	299.00	10	30	t	2026-12-02 14:42:55.739569	2026-12-02 14:42:55.739569
\.


--
-- Data for Name: subscriptions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.subscriptions (subscription_id, user_id, plan_id, start_date, end_date, status, amount_paid, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (user_id, name, email, password_hash, phone, role, address, is_active, created_at, updated_at) FROM stdin;
2	Rahul Mehta	rahul@gmail.com	$2a$12$Xc3jdbfx.LPiwKqVGvv3Eu8B/cPhI/PIiyDemV7GttWQSgjD4qtbO	9876500002	member	Ahmedabad, Gujarat	t	2026-11-05 11:30:00	2026-11-05 11:30:00
3	Priya Patel	priya@gmail.com	$2a$12$9gQo3k1h0dz9wzTavDeBwuHazobQATljZ279s5ZbzBvXzuWcivqpC	9876500003	member	Surat, Gujarat	t	2026-11-10 14:15:00	2026-11-10 14:15:00
4	Test User	testuser1@libri.com	$argon2id$v=19$m=65536,t=3,p=4$Gfua39Nd9aGUHEFbLyH6KA$/FABr3DdLW/3o/GmTbPPgJGKB7U5lcyb1iKk2X59VY8	9876543210	member	Vadodara	t	2026-12-02 19:16:57.251201	2026-12-02 19:16:57.251201
1	System Admin	admin@libri.com	$argon2id$v=19$m=65536,t=3,p=4$a9pw+jX7Ju6KIJi6swNxXQ$jSsknbbdA4ZfSqu50TZENkgnTVYPHdJ72UZysXJ8H9E	9876500001	admin	Vadodara, Gujarat	t	2026-11-01 10:00:00	2026-11-01 10:00:00
\.


--
-- Name: books_book_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.books_book_id_seq', 16, true);


--
-- Name: borrowings_borrowing_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.borrowings_borrowing_id_seq', 11, true);


--
-- Name: order_items_order_item_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_items_order_item_id_seq', 9, true);


--
-- Name: orders_order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_order_id_seq', 9, true);


--
-- Name: subscription_plans_plan_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.subscription_plans_plan_id_seq', 3, true);


--
-- Name: subscriptions_subscription_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.subscriptions_subscription_id_seq', 1, false);


--
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_user_id_seq', 5, true);


--
-- Name: books books_isbn_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_isbn_key UNIQUE (isbn);


--
-- Name: books books_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_pkey PRIMARY KEY (book_id);


--
-- Name: borrowings borrowings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_pkey PRIMARY KEY (borrowing_id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (order_item_id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (order_id);


--
-- Name: orders orders_razorpay_order_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_razorpay_order_id_key UNIQUE (razorpay_order_id);


--
-- Name: orders orders_razorpay_payment_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_razorpay_payment_id_key UNIQUE (razorpay_payment_id);


--
-- Name: subscription_plans subscription_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscription_plans
    ADD CONSTRAINT subscription_plans_pkey PRIMARY KEY (plan_id);


--
-- Name: subscription_plans subscription_plans_plan_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscription_plans
    ADD CONSTRAINT subscription_plans_plan_name_key UNIQUE (plan_name);


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (subscription_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_phone_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_phone_key UNIQUE (phone);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: borrowings borrowings_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(book_id);


--
-- Name: borrowings borrowings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: order_items order_items_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(book_id);


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id);


--
-- Name: orders orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: subscriptions subscriptions_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.subscription_plans(plan_id);


--
-- Name: subscriptions subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- PostgreSQL database dump complete
--

\unrestrict gSNHBvMIAeRYK03ZnjWLknPKiSteualpgO5ujnBHmpFUwEKAtQclAqbTi1C8s0D

