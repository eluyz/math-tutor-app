import type { LessonId, LocalizedText } from "../contracts";

type Guide = { foundation: LocalizedText; intuition: LocalizedText };
function guide(pl: string, en: string, intuitionPl: string, intuitionEn: string): Guide {
  return { foundation: { pl, en }, intuition: { pl: intuitionPl, en: intuitionEn } };
}

// Concept bridges supplement the existing worked steps and authored prerequisite lessons.
const guides: readonly [RegExp, Guide][] = [
  [/quadratic-equations/, guide(
    "Równanie kwadratowe ma postać ax²+bx+c=0 przy a≠0. Δ=b²−4ac wskazuje liczbę pierwiastków rzeczywistych.",
    "A quadratic equation has form ax²+bx+c=0 with a≠0. Δ=b²−4ac determines the number of real roots.",
    "Na wykresie szukasz miejsc, gdzie parabola przecina lub dotyka osi x.", "On the graph, look for where the parabola crosses or touches the x-axis.")],
  [/system-substitution/, guide(
    "Wyznacz jedną niewiadomą w jednym równaniu. Zastąp nią tę samą niewiadomą w drugim, zachowując obie równości.",
    "Isolate one unknown in one equation. Substitute that expression for the same unknown in the other equation, preserving both equalities.",
    "Dwa zapisy tej samej wartości można ze sobą zrównać, aby zostało równanie z jedną niewiadomą.", "Equate two expressions for the same value to leave an equation in a single unknown.")],
  [/system-rank|system-gauss|system-five|rank-|rank-capelli/, guide(
    "Rząd to liczba niezależnych wierszy. A zawiera współczynniki, a [A|b] także prawą stronę. Nierówne rzędy oznaczają sprzeczność. Przy równych rzędach liczba wolnych zmiennych to liczba niewiadomych minus rząd.",
    "Rank counts independent rows. A contains coefficients and [A|b] adds the right-hand side. Different ranks imply inconsistency. With equal ranks, the number of free variables is the number of unknowns minus the rank.",
    "W redukcji szukaj wiersza 0 = c z c≠0 oraz kolumn bez elementu wiodącego. Pierwszy świadczy o sprzeczności, drugie mogą dać parametry.", "In reduction, look for a row 0 = c with c≠0 and for columns without pivots. The first exposes inconsistency, while the latter can supply parameters.")],
  [/system-cramer/, guide(
    "W kwadratowym układzie Ax=b reguła Cramera wymaga det A≠0. W liczniku dla xᵢ zastąp i-tą kolumnę macierzy A kolumną b.",
    "For a square system Ax=b, Cramer's rule requires det A≠0. In the numerator for xᵢ, replace column i of A with b.",
    "Najpierw zdecyduj, czy wolno dzielić przez det A. Przy zerowym wyznaczniku porównaj rzędy.", "First decide whether division by det A is allowed. Compare ranks when the determinant vanishes.")],
  [/system-inverse|inverse-|equation-/, guide(
    "A⁻¹ odwraca działanie A, gdy A jest odwracalna. W Ax=b mnożymy z lewej przez A⁻¹, bo iloczyny macierzy zależą od kolejności.",
    "A⁻¹ reverses A when A is invertible. For Ax=b we multiply on the left by A⁻¹ because matrix products depend on order.",
    "Zaznacz położenie niewiadomej i sprawdź wymiary, zanim wybierzesz stronę mnożenia.", "Mark where the unknown occurs and check dimensions before choosing which side to multiply.")],
  [/system-/, guide(
    "Rozwiązanie układu spełnia wszystkie jego równania jednocześnie. W eliminacji dodaj wielokrotność jednego równania do drugiego, zachowując zbiór rozwiązań.",
    "A system solution satisfies every equation at once. In elimination, adding a multiple of one equation to another preserves the solution set.",
    "Dla dwóch równań z dwiema niewiadomymi wspólne punkty prostych odpowiadają rozwiązaniom. Przewidź, czy połączenie równań zlikwiduje jedną niewiadomą.", "For two equations in two unknowns, intersections of the lines represent the solutions. Predict whether combining the equations eliminates an unknown.")],
  [/determinant|sarrus|laplace|gaussian-four/, guide(
    "Wyznacznik jest liczbą przypisaną macierzy kwadratowej. Zmiana kolejności dwóch wierszy odwraca znak, a dodanie wielokrotności wiersza do innego zachowuje wartość.",
    "The determinant is a number assigned to a square matrix. Swapping rows changes its sign, while adding a multiple of one row to another preserves it.",
    "W 2×2 wyznacznik jest polem ze znakiem. Zależne kolumny spłaszczają figurę i dają zero. W większej macierzy szukaj zer lub dogodnego wiersza do redukcji.", "In 2×2 the determinant is signed area. Dependent columns flatten the shape and yield zero. In a larger matrix, look for zeros or a convenient row for reduction.")],
  [/matrix-path-(product|matrix-laws|chains|powers|compatibility)/, guide(
    "W AB liczba kolumn A musi równać się liczbie wierszy B. Element wyniku otrzymujesz z iloczynów odpowiadających sobie elementów wiersza i kolumny.",
    "In AB the column count of A must equal the row count of B. Each result entry is a sum of products from the matching row and column.",
    "Ustal wymiary wyniku przed rachunkiem. Odwrócenie kolejności może zmienić wynik lub sprawić, że iloczyn nie istnieje.", "Predict the result dimensions before calculating. Reversing the order can change the result or make the product undefined.")],
  [/matrix-path-/, guide(
    "Macierz to prostokątna tablica liczb. aᵢⱼ oznacza element w wierszu i oraz kolumnie j. Dodawanie i odejmowanie łączy odpowiadające sobie pozycje, a transpozycja zamienia wiersze z kolumnami.",
    "A matrix is a rectangular array. aᵢⱼ means the entry in row i and column j. Addition and subtraction pair matching positions, while transposition exchanges rows and columns.",
    "Zaznacz najpierw potrzebny wiersz i kolumnę. Przy działaniu na tablicach sprawdź, czy operacja zachowa ich wymiary.", "Locate the relevant row and column first. For an operation on arrays, predict whether it preserves their dimensions.")],
  [/function-graph|graph-basic|graph-gaps/, guide(
    "Dziedzina to dozwolone wartości x, a zbiór wartości to osiągane wartości y. Pełny punkt należy do wykresu, pusty oznacza wyłączenie.",
    "The domain is the set of allowed x values and the range is the set of attained y values. A filled endpoint is included; an open one is excluded.",
    "Rzutuj wykres na odpowiednią oś. Wyłączenie jednego punktu nie usuwa wartości y, jeżeli osiąga ją inny punkt wykresu.", "Project the graph onto the appropriate axis. Excluding one point does not remove a y-value attained at another point.")],
  [/function-composition/, guide(
    "Złożenie f(g(x)) najpierw stosuje g, potem f. Funkcja odwrotna cofa przyporządkowanie, jeśli każdej wartości odpowiada dokładnie jeden argument.",
    "The composition f(g(x)) applies g first and then f. An inverse reverses the mapping when each output corresponds to exactly one input.",
    "Prześledź drogi argumentu przez obie funkcje. Zmiana kolejności może zmienić również dozwolone argumenty.", "Trace an input through both functions. Reversing their order can also change the allowed inputs.")],
  [/function-/, guide(
    "Argument x jest wejściem, f(x) oznacza przypisaną wartość. Sprawdź każdy warunek dziedziny: dzielenie wymaga niezerowego mianownika, pierwiastek parzysty liczby nieujemnej, a logarytm dodatniego argumentu.",
    "The input is x and f(x) is its output. Check each domain restriction: division needs a nonzero denominator, an even root needs a nonnegative radicand, and a logarithm needs a positive argument.",
    "Odrzuć niedozwolone wejścia przed przekształceniem. Na osi zaznacz, gdzie wszystkie warunki zachodzą jednocześnie.", "Exclude invalid inputs before transforming. Mark where all restrictions hold simultaneously on a number line.")],
  [/limit-/, guide(
    "Granica opisuje wartości w pobliżu punktu, a nie samą wartość funkcji w nim. Przy podejściu obustronnym wynik musi być ten sam z lewej i prawej.",
    "A limit describes values near a point, independently of the function value there. A two-sided limit requires agreement from left and right.",
    "Rozpoznaj, co dzieje się z głównymi składnikami. Gdy pojawia się 0/0, poszukaj równoważnego zapisu dla x różnego od punktu, zamiast dzielić przez zero.", "Identify what happens to the leading parts. For 0/0, find an equivalent expression away from the point instead of dividing by zero.")],
  [/derivative-chain/, guide(
    "Pochodna złożenia mierzy zmianę obu poziomów. Jeżeli y=f(g(x)), pomnóż pochodną f w punkcie g(x) przez pochodną g.",
    "A composition's derivative accounts for change at both levels. For y=f(g(x)), multiply the derivative of f at g(x) by the derivative of g.",
    "Najpierw nazwij funkcję wewnętrzną i zewnętrzną. Pochodna pierwszej opisuje, jak szybko zmienia się wejście drugiej.", "Identify the inner and outer functions first. The inner derivative describes how quickly the outer input changes.")],
  [/derivative-product-quotient/, guide(
    "W iloczynie różniczkuj po jednym czynniku, drugi pozostawiając bez zmian. W ilorazie zachowaj kolejność N′D−ND′ i sprawdź D≠0.",
    "For a product, differentiate one factor at a time and keep the other fixed. For a quotient, keep the order N′D−ND′ and require D≠0.",
    "Wyobraź sobie małą zmianę obu czynników. Pierwszy rząd zmiany daje dwa składniki.", "Imagine a small change in both factors. The first-order change gives two contributions.")],
  [/derivative-/, guide(
    "Pochodna f′ opisuje chwilowe tempo zmiany. Jej znak pomaga stwierdzić, gdzie funkcja rośnie lub maleje. Zero pochodnej daje kandydata, którego trzeba sklasyfikować.",
    "The derivative f′ describes instantaneous rate of change. Its sign indicates increasing or decreasing behavior. A zero derivative gives a candidate that still needs classification.",
    "Wyobraź sobie styczną przesuwaną po wykresie. Zbadaj zmianę nachylenia, a przy ekstremach także brzeg dziedziny.", "Imagine moving a tangent along the graph. Inspect changes in slope and check domain boundaries when looking for extrema.")],
  [/integral-substitution/, guide(
    "Podstawienie u=g(x) odwraca regułę łańcuchową. Szukamy wyrażenia wewnętrznego oraz jego pochodnej w podcałkowej. W całce oznaczonej przelicz granice albo wróć do x.",
    "The substitution u=g(x) reverses the chain rule. Look for an inner expression and its derivative in the integrand. For a definite integral, change both bounds or return to x.",
    "Wybierz wewnętrzne wyrażenie tak, by jego zmiana pochłonęła możliwie dużo podcałkowej.", "Choose an inner expression whose differential accounts for as much of the integrand as possible.")],
  [/integral-parts|integral-recurring/, guide(
    "Całkowanie przez części odwraca regułę iloczynu: ∫u dv=uv−∫v du. u różniczkujemy, a dv całkujemy. Jeśli całka wraca, przenieś jej wielokrotność na jedną stronę.",
    "Integration by parts reverses the product rule: ∫u dv=uv−∫v du. Differentiate u and integrate dv. If the integral recurs, collect its multiples on one side.",
    "Wybierz u tak, aby po różniczkowaniu uprościło wyrażenie. Sprawdź, czy nowa całka rzeczywiście jest łatwiejsza.", "Choose u so differentiation simplifies it. Check whether the remaining integral is actually easier.")],
  [/integral-area|integral-arc|integral-improper|integral-definite/, guide(
    "Całka oznaczona sumuje wkłady na przedziale [a,b]. Dla funkcji pierwotnej F wynik to F(b)−F(a). Niewłaściwe końce przedziału wymagają granicy.",
    "A definite integral adds contributions on [a,b]. For an antiderivative F, the result is F(b)−F(a). Improper endpoints require a limit.",
    "Ustal, co sumujesz: pole ze znakiem, różnicę wysokości albo długość małych odcinków. Rozdziel przedział w punktach zmiany wzoru lub osobliwości.", "Identify what you are adding: signed area, a difference in heights, or lengths of small pieces. Split at changes of expression or singular points.")],
  [/integral-/, guide(
    "F jest funkcją pierwotną f, jeśli F′=f. Zapis ∫f(x) dx poleca całkowanie po x. Każda stała C znika przy różniczkowaniu, dlatego występuje w całce nieoznaczonej.",
    "F is an antiderivative of f if F′=f. The notation ∫f(x) dx asks to integrate with respect to x. An arbitrary constant C disappears on differentiation.",
    "Sprawdź proponowaną funkcję przez różniczkowanie. Dla sum można osobno całkować składniki.", "Check a proposed function by differentiating it. For sums, integrate the terms separately.")],
  [/multivar-/, guide(
    "Funkcja f(x,y) przyjmuje dwa argumenty. Pochodna cząstkowa zmienia jeden, zatrzymując drugi. Gradient ∇f zbiera obie pochodne, a Hessian opisuje pochodne drugiego rzędu.",
    "A function f(x,y) has two inputs. A partial derivative varies one while holding the other fixed. The gradient ∇f collects the partials, and the Hessian contains second derivatives.",
    "Przekrój zatrzymuje jedną współrzędną, warstwica zatrzymuje wartość funkcji. Przy granicach różne wyniki wzdłuż dwóch dróg obalają istnienie wspólnej granicy.", "A slice fixes an input, while a contour fixes the output. For limits, two paths with different limiting values rule out a common limit.")],
];

export function conceptGuide(lesson: LessonId) {
  return guides.find(([pattern]) => pattern.test(lesson))?.[1];
}
