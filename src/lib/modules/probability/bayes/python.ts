export interface Params {
	prevalence: number;
	sensitivity: number;
	specificity: number;
}

export const python = ({ prevalence, sensitivity, specificity }: Params) => `import math
import numpy as np

prevalence = ${prevalence}     # P(condition): share of people who have it
sensitivity = ${sensitivity}   # P(positive | condition)
specificity = ${specificity}   # P(negative | no condition)

# Exact Bayes' theorem
p_pos = sensitivity * prevalence + (1 - specificity) * (1 - prevalence)
ppv = sensitivity * prevalence / p_pos                    # P(condition | positive)
npv = specificity * (1 - prevalence) / (1 - p_pos)        # P(no condition | negative)
print(f"P(condition | positive)    = {ppv:.2%}")
print(f"P(no condition | negative) = {npv:.2%}")

# Natural frequencies for 1,000 people (rounded to whole people)
def whole(x):  # round to whole people, ties go down
    return math.ceil(x - 0.5 - 1e-9)

n = 1000
with_cond = whole(n * prevalence)
without = n - with_cond
tp = whole(with_cond * sensitivity)
fn = with_cond - tp
tn = whole(without * specificity)
fp = without - tn
print(f"\\n{'':>16}{'positive':>10}{'negative':>10}{'total':>8}")
print(f"{'condition':>16}{tp:>10}{fn:>10}{with_cond:>8}")
print(f"{'no condition':>16}{fp:>10}{tn:>10}{without:>8}")
print(f"Of {tp + fp} positives, {tp} are true positives and {fp} are false positives.")

# Simulation: 100,000 random people confirm the exact result
rng = np.random.default_rng(seed=1)
m = 100_000
has = rng.random(m) < prevalence
positive = np.where(has, rng.random(m) < sensitivity, rng.random(m) > specificity)
print(f"\\nSimulated P(condition | positive)    = {has[positive].mean():.2%}")
print(f"Simulated P(no condition | negative) = {(~has[~positive]).mean():.2%}")
`;

export interface SpamParams {
	baseRate: number;
	wordSpam: number;
	wordHam: number;
	twoWords: boolean;
	word2Spam: number;
	word2Ham: number;
}

export const pythonSpam = ({
	baseRate,
	wordSpam,
	wordHam,
	twoWords,
	word2Spam,
	word2Ham
}: SpamParams) => `import math
import numpy as np

base_rate = ${baseRate}      # P(spam): share of incoming e-mails that are spam
word_spam = ${wordSpam}      # P(word 1 | spam)
word_ham = ${wordHam}       # P(word 1 | not spam)
${
	twoWords
		? `word2_spam = ${word2Spam}     # P(word 2 | spam)
word2_ham = ${word2Ham}      # P(word 2 | not spam)
`
		: ''
}
# Bayes' theorem: the prior is updated by each word in turn
def update(prior, p_spam, p_ham):
    p_word = p_spam * prior + p_ham * (1 - prior)
    return p_spam * prior / p_word

post = update(base_rate, word_spam, word_ham)
print(f"P(spam | word 1) = {post:.2%}")
${
	twoWords
		? `post2 = update(post, word2_spam, word2_ham)   # naive Bayes: words are independent given the class
print(f"P(spam | word 1 and word 2) = {post2:.2%}")
post = post2
`
		: ''
}
# Natural frequencies for 1,000 e-mails (rounded to whole e-mails)
def whole(x):  # round to whole e-mails, ties go down
    return math.ceil(x - 0.5 - 1e-9)

n = 1000
spam = whole(n * base_rate)
ham = n - spam
p_s = word_spam${twoWords ? ' * word2_spam' : ''}
p_h = word_ham${twoWords ? ' * word2_ham' : ''}
spam_hit = whole(spam * p_s)
ham_hit = whole(ham * p_h)
print(f"\\n{'':>10}{'${twoWords ? 'with both' : 'with word'}':>11}{'without':>9}{'total':>8}")
print(f"{'spam':>10}{spam_hit:>11}{spam - spam_hit:>9}{spam:>8}")
print(f"{'not spam':>10}{ham_hit:>11}{ham - ham_hit:>9}{ham:>8}")
print(f"Of {spam_hit + ham_hit} e-mails with ${twoWords ? 'both words' : 'the word'}, {spam_hit} are spam and {ham_hit} are not.")

# Simulation: 100,000 random e-mails confirm the exact result
rng = np.random.default_rng(seed=1)
m = 100_000
is_spam = rng.random(m) < base_rate
has_word = np.where(is_spam, rng.random(m) < word_spam, rng.random(m) < word_ham)
${
	twoWords
		? `has_word &= np.where(is_spam, rng.random(m) < word2_spam, rng.random(m) < word2_ham)
`
		: ''
}print(f"\\nSimulated P(spam | ${twoWords ? 'both words' : 'word'}) = {is_spam[has_word].mean():.2%}")
`;
